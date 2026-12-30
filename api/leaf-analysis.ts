import { isAiConfigured, analyzeImageJson, AiNotConfiguredError } from './_lib/aiService';
import { clientKey, rateLimit, jsonError, jsonOk } from './_lib/validate';

export const config = {
  runtime: 'edge',
};

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

interface LeafAnalysisResponse {
  diseaseName: { en: string; hi: string };
  confidence: number;
  visibleSymptoms: { en: string; hi: string }[];
  possibleCauses: { en: string; hi: string }[];
  safeManagementSuggestions: { en: string; hi: string }[];
  urgencyLevel: 'Low' | 'Medium' | 'High';
  uncertaintyNote: { en: string; hi: string };
  isCropLeaf: boolean;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return jsonError('Method not allowed. Use POST.', 405);

  const { ok } = rateLimit(clientKey(req), 10, 60_000);
  if (!ok) return jsonError('Too many requests. Please wait a minute.', 429);

  if (!isAiConfigured()) {
    return jsonError(
      'AI vision is not configured on this server. Add GEMINI_API_KEY to enable leaf disease analysis.',
      503
    );
  }

  try {
    // Expect JSON body: { imageBase64: string, mimeType: string, crop?: string }
    const body = (await req.json().catch(() => ({}))) as {
      imageBase64?: string;
      mimeType?: string;
      crop?: string;
    };

    const imageBase64 = body.imageBase64;
    const mimeType = (body.mimeType || '').toLowerCase();

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return jsonError('Missing imageBase64 payload.', 400);
    }

    // Base64 size check (4/3 expansion => bytes = len * 3/4)
    const approxBytes = Math.floor((imageBase64.length * 3) / 4);
    if (approxBytes > MAX_IMAGE_BYTES) {
      return jsonError('Image too large. Maximum 5 MB.', 413);
    }

    if (!ALLOWED_TYPES.includes(mimeType)) {
      return jsonError('Unsupported file type. Only JPG, JPEG and PNG are allowed.', 415);
    }

    // Basic base64 sanity check
    if (!/^[A-Za-z0-9+/=]+$/.test(imageBase64.slice(0, 512))) {
      return jsonError('Malformed image payload.', 400);
    }

    const crop = typeof body.crop === 'string' ? body.crop.slice(0, 40) : '';

    const prompt = `
You are a careful plant pathology assistant for smallholder farmers in Madhya Pradesh, India.
Analyze the attached crop leaf image. Crop context (may be empty): "${crop}".

Analyze strictly by what is VISIBLE. If the image is unclear, blurry, not a plant leaf, or you cannot identify anything meaningful, set "isCropLeaf": false and leave the other fields as empty arrays with empty strings, and set "confidence": 0.

Return valid JSON exactly matching:
{
  "isCropLeaf": true/false,
  "diseaseName": { "en": "likely disease or 'Unclear — please retake photo'", "hi": "Hindi name" },
  "confidence": 0-100,
  "visibleSymptoms": [ { "en": "symptom", "hi": "Hindi" } ],
  "possibleCauses": [ { "en": "cause", "hi": "Hindi" } ],
  "safeManagementSuggestions": [ { "en": "general safe management step", "hi": "Hindi" } ],
  "urgencyLevel": "Low" | "Medium" | "High",
  "uncertaintyNote": { "en": "plain-language note on uncertainty", "hi": "Hindi" }
}

Rules:
- NEVER present the result as a confirmed diagnosis — always preliminary.
- No chemical dosage numbers; only general safe practices (removal, spacing, drainage, consulting KVK).
- If healthy, say so and describe what looks healthy.
- Confidence must reflect visual ambiguity honestly.
- 2-4 symptoms, 1-3 causes, 2-4 management suggestions.
- Simple farmer-friendly language in both languages.
`;

    const result = await analyzeImageJson<LeafAnalysisResponse>(
      prompt,
      { data: imageBase64, mimeType },
      { temperature: 0.2, maxOutputTokens: 1500, timeoutMs: 45_000 }
    );

    // Guard against AI not flagging non-leaf images
    if (typeof result.isCropLeaf !== 'boolean') {
      result.isCropLeaf = true; // default; downstream UI will still show uncertainty
    }

    return jsonOk({ analysis: result, aiPowered: true }, 200);
  } catch (err: unknown) {
    if (err instanceof AiNotConfiguredError) {
      return jsonError('AI service not configured.', 503);
    }
    const msg = err instanceof Error ? err.message : 'Leaf analysis failed';
    return jsonError('Leaf analysis failed. The image may be unclear or the service is busy.', 502, msg);
  }
}