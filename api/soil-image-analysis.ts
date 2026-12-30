import { isAiConfigured, analyzeImageJson, AiNotConfiguredError } from './_lib/aiService';
import { clientKey, rateLimit, jsonError, jsonOk } from './_lib/validate';

export const config = {
  runtime: 'edge',
};

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

interface SoilImageResponse {
  apparentColor: { en: string; hi: string };
  visibleTextureClues: { en: string; hi: string };
  organicMatterIndicators: { en: string; hi: string };
  visibleDebrisOrStones: { en: string; hi: string };
  isSoilImage: boolean;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return jsonError('Method not allowed. Use POST.', 405);

  const { ok } = rateLimit(clientKey(req), 10, 60_000);
  if (!ok) return jsonError('Too many requests. Please wait a minute.', 429);

  if (!isAiConfigured()) {
    return jsonError(
      'AI vision is not configured on this server. Add GEMINI_API_KEY to enable soil image analysis.',
      503
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      imageBase64?: string;
      mimeType?: string;
    };

    const imageBase64 = body.imageBase64;
    const mimeType = (body.mimeType || '').toLowerCase();

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return jsonError('Missing imageBase64 payload.', 400);
    }

    const approxBytes = Math.floor((imageBase64.length * 3) / 4);
    if (approxBytes > MAX_IMAGE_BYTES) {
      return jsonError('Image too large. Maximum 5 MB.', 413);
    }

    if (!ALLOWED_TYPES.includes(mimeType)) {
      return jsonError('Unsupported file type. Only JPG, JPEG and PNG are allowed.', 415);
    }

    if (!/^[A-Za-z0-9+/=]+$/.test(imageBase64.slice(0, 512))) {
      return jsonError('Malformed image payload.', 400);
    }

    const prompt = `
You are a soil observation assistant for farmers in Madhya Pradesh, India.
Look at the attached soil image and provide ONLY qualitative VISUAL observations.
If the image is not soil (e.g., a person, a building, random objects), set "isSoilImage": false and make all string fields empty strings.

Return valid JSON exactly matching:
{
  "isSoilImage": true/false,
  "apparentColor": { "en": "e.g. 'Dark brown to black'", "hi": "Hindi color description" },
  "visibleTextureClues": { "en": "clay-like vs gritty vs crumbly appearance", "hi": "Hindi" },
  "organicMatterIndicators": { "en": "dark hue, residues, roots visible?", "hi": "Hindi" },
  "visibleDebrisOrStones": { "en": "stones, plastics, crop residue", "hi": "Hindi" }
}

STRICT RULES:
- NEVER estimate or infer pH, NPK, exact composition, or lab values from the image.
- Visual observations only, hedged with "appears/likely".
- Farmer-friendly simple language.
`;

    const result = await analyzeImageJson<SoilImageResponse>(
      prompt,
      { data: imageBase64, mimeType },
      { temperature: 0.2, maxOutputTokens: 1000, timeoutMs: 45_000 }
    );

    return jsonOk(
      {
        analysis: {
          apparentColor: result.apparentColor || { en: 'Not determined', hi: 'निर्धारित नहीं' },
          visibleTextureClues: result.visibleTextureClues || { en: 'Not determined', hi: 'निर्धारित नहीं' },
          organicMatterIndicators: result.organicMatterIndicators || { en: 'Not determined', hi: 'निर्धारित नहीं' },
          visibleDebrisOrStones: result.visibleDebrisOrStones || { en: 'Not determined', hi: 'निर्धारित नहीं' },
          isSoilImage: result.isSoilImage !== false,
        },
        disclaimer: {
          en: 'Visual inspection CANNOT determine exact pH, NPK, or chemical composition. Use laboratory testing for accurate measurements.',
          hi: 'दृश्य निरीक्षण सटीक pH, NPK या रासायनिक संरचना नहीं बता सकता। सटीक माप के लिए प्रयोगशाला जांच कराएं।',
        },
        aiPowered: true,
      },
      200
    );
  } catch (err: unknown) {
    if (err instanceof AiNotConfiguredError) {
      return jsonError('AI service not configured.', 503);
    }
    const msg = err instanceof Error ? err.message : 'Soil image analysis failed';
    return jsonError('Soil image analysis failed. The image may be unclear or the service is busy.', 502, msg);
  }
}