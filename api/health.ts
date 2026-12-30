import { jsonOk } from './_lib/validate';
import { isAiConfigured } from './_lib/aiService';

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ error: true, message: 'Method not allowed. Use GET.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let soilgrids = 'unknown';
  try {
    const res = await fetch(
      'https://rest.isric.org/soilgrids/v2.0/properties/query?lat=23.25&lon=77.4&property=phh2o&depth=0-5cm&value=mean',
      { signal: AbortSignal.timeout(6000) }
    );
    soilgrids = res.ok ? 'up' : `down (HTTP ${res.status})`;
  } catch {
    soilgrids = 'down (timeout/error)';
  }

  return jsonOk(
    {
      status: 'ok',
      time: new Date().toISOString(),
      services: {
        ai: isAiConfigured() ? 'configured' : 'not-configured',
        soilgrids,
      },
    },
    200
  );
}