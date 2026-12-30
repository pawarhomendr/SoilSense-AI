/** Input validation + rate limiting helpers for serverless functions. */

const MAX_BODY_BYTES = 6 * 1024 * 1024; // 6MB (images ~5MB + overhead)

export function validateLatLon(lat: unknown, lon: unknown): { lat: number; lon: number } | null {
  const la = typeof lat === 'string' ? Number(lat) : lat;
  const lo = typeof lon === 'string' ? Number(lon) : lon;
  if (typeof la !== 'number' || typeof lo !== 'number') return null;
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
  return { lat: la, lon: lo };
}

export function clampNumber(value: unknown, min: number, max: number): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) return undefined;
  return Math.min(Math.max(n, min), max);
}

/**
 * Read the request body safely with a size cap.
 * Returns parsed JSON, raw text, or null when over the limit.
 */
export async function readBody(req: Request): Promise<{ json: unknown } | { text: string } | null> {
  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await req.formData();
    return { json: { __formData: Object.fromEntries(form.entries()) } };
  }
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    return { json: JSON.parse(text) };
  } catch {
    return { text };
  }
}

/** In-memory sliding-window rate limiter. Per-instance; fine for an MVP. */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit = 20, windowMs = 60_000): { ok: boolean; remaining: number } {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, remaining: 0 };
  }
  hits.push(now);
  buckets.set(key, hits);
  // occasional cleanup to avoid unbounded growth on warm instances
  if (buckets.size > 500) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t > windowMs)) buckets.delete(k);
    }
  }
  return { ok: true, remaining: limit - hits.length };
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'local';
  return fwd.split(',')[0].trim();
}

export function jsonError(message: string, status = 400, details?: string): Response {
  return new Response(JSON.stringify({ error: true, message, details }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function jsonOk(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
