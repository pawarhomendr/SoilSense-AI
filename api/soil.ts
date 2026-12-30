import { soilGridsProvider, deriveTextureClass } from './_lib/soilProvider';
import { validateLatLon, clientKey, rateLimit, jsonError, jsonOk } from './_lib/validate';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonError('Method not allowed. Use POST.', 405);
  }

  const { ok, remaining } = rateLimit(clientKey(req), 20, 60_000);
  if (!ok) {
    return jsonError('Too many requests. Please try again in a minute.', 429);
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { lat?: number; lon?: number };
    const coords = validateLatLon(body.lat, body.lon);

    if (!coords) {
      return jsonError('Invalid coordinates. Please provide valid numeric lat (−90..90) and lon (−180..180).', 400);
    }

    const profile = await soilGridsProvider.getSoilProfile(coords.lat, coords.lon);

    // Derive approximate texture class from sand/clay
    let sand: number | undefined;
    let clay: number | undefined;
    for (const p of profile.properties) {
      if (p.name === 'Sand') sand = p.value;
      if (p.name === 'Clay') clay = p.value;
    }

    const derivedTexture = deriveTextureClass(sand, clay);

    return jsonOk(
      {
        profile,
        derivedTexture,
        rateLimitRemaining: remaining,
      },
      200
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch soil data';
    return jsonError(
      'SoilGrids API unavailable or timed out.',
      503,
      message
    );
  }
}