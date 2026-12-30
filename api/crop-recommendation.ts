import { scoreCrops, Season, Irrigation, Category } from './_lib/cropRules';
import { isAiConfigured, generateJson } from './_lib/aiService';
import { clientKey, rateLimit, jsonError, jsonOk, clampNumber } from './_lib/validate';
import { deriveTextureClass } from './_lib/soilProvider';

export const config = {
  runtime: 'edge',
};

interface CropRecRequestBody {
  soil?: {
    pH?: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
    organicCarbon?: number;
    clay?: number;
    sand?: number;
    texture?: string;
    source?: 'soilgrids' | 'manual' | 'demo';
  };
  location?: { lat?: number; lon?: number; name?: string };
  season?: Season;
  irrigation?: Irrigation;
  category?: Category;
  language?: 'en' | 'hi';
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return jsonError('Method not allowed. Use POST.', 405);

  const { ok } = rateLimit(clientKey(req), 15, 60_000);
  if (!ok) return jsonError('Too many requests. Please wait a minute.', 429);

  try {
    const body = (await req.json().catch(() => ({}))) as CropRecRequestBody;

    const pH = clampNumber(body.soil?.pH, 3, 11) ?? 7.0;
    const season: Season = ['Kharif', 'Rabi', 'Zaid'].includes(body.season || '')
      ? body.season!
      : 'Kharif';
    const irrigation: Irrigation = ['rainfed', 'partial', 'full'].includes(body.irrigation || '')
      ? body.irrigation!
      : 'partial';
    const category: Category = ['cereals', 'pulses', 'oilseeds', 'vegetables', 'cash', 'any'].includes(body.category || '')
      ? body.category!
      : 'any';

    let texture = body.soil?.texture;
    if (!texture && body.soil?.sand !== undefined && body.soil?.clay !== undefined) {
      texture = deriveTextureClass(body.soil.sand, body.soil.clay) || undefined;
    }

    const soilInput = {
      pH,
      nitrogen: clampNumber(body.soil?.nitrogen, 0, 100),
      phosphorus: clampNumber(body.soil?.phosphorus, 0, 500),
      potassium: clampNumber(body.soil?.potassium, 0, 1000),
      organicCarbon: clampNumber(body.soil?.organicCarbon, 0, 100),
      clay: clampNumber(body.soil?.clay, 0, 100),
      sand: clampNumber(body.soil?.sand, 0, 100),
      texture,
    };

    // 1. Deterministic rules evaluation
    const scored = scoreCrops(soilInput, season, irrigation, category);

    // 2. Enhance with Gemini if available, otherwise return rule-derived responses
    const recommendations = [];

    const aiAvailable = isAiConfigured();

    if (aiAvailable) {
      for (const item of scored) {
        try {
          const prompt = `
Act as an expert agronomy advisor for central India (Madhya Pradesh).
Given the crop "${item.rule.name.en}" with deterministic suitability score ${item.score}/100 for a soil profile with:
- pH: ${pH}
- Texture: ${texture || 'Loam'}
- Season: ${season}
- Irrigation: ${irrigation}
- Matched strengths: ${item.matchedFactors.join('; ')}
- Limitations: ${item.penaltyFactors.join('; ')}

Provide concise agronomic guidance in valid JSON matching this schema exactly:
{
  "suitabilityExplanation": { "en": "string", "hi": "string in clear Hindi" },
  "whyRecommended": { "en": "string", "hi": "string in clear Hindi" },
  "expectedYieldEstimate": { "en": "string (e.g. 20-25 Quintals/Hectare)", "hi": "string in Hindi" }
}
Do NOT invent fake soil measurements. Frame as estimated range for planning only.
`;
          const aiRes = await generateJson<{
            suitabilityExplanation: { en: string; hi: string };
            whyRecommended: { en: string; hi: string };
            expectedYieldEstimate: { en: string; hi: string };
          }>(prompt, { temperature: 0.3, maxOutputTokens: 600 });

          recommendations.push({
            id: item.rule.id,
            name: item.rule.name,
            suitabilityScore: item.score,
            suitabilityExplanation: aiRes.suitabilityExplanation || {
              en: `Score ${item.score}/100 based on pH ${pH} and ${season} fit.`,
              hi: `pH ${pH} और ${season} अनुकूलता के आधार पर स्कोर ${item.score}/100।`,
            },
            idealSoil: item.rule.idealSoil,
            waterRequirements: item.rule.waterRequirements,
            season: item.rule.seasons[0],
            nutrientConsiderations: item.rule.nutrientConsiderations,
            risksAndLimitations: item.rule.risksAndLimitations,
            whyRecommended: aiRes.whyRecommended || {
              en: item.matchedFactors.join('. ') || 'Agronomically suited crop.',
              hi: item.matchedFactors.join('. ') || 'कृषि की दृष्टि से उपयुक्त फसल।',
            },
            expectedYieldEstimate: aiRes.expectedYieldEstimate || item.rule.expectedYieldRange,
          });
        } catch {
          // Fallback to deterministic text if Gemini single call fails
          recommendations.push(buildDeterministicRecommendation(item));
        }
      }
    } else {
      // AI key not present: pure deterministic recommendations
      for (const item of scored) {
        recommendations.push(buildDeterministicRecommendation(item));
      }
    }

    return jsonOk({
      season,
      irrigation,
      category,
      soil: soilInput,
      aiEnhanced: aiAvailable,
      recommendations,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Recommendation failed';
    return jsonError('Failed to generate crop recommendations', 500, msg);
  }
}

function buildDeterministicRecommendation(item: ReturnType<typeof scoreCrops>[0]) {
  const r = item.rule;
  const matchTextEn = item.matchedFactors.length > 0 ? item.matchedFactors.join(', ') : 'Good baseline agronomic fit.';
  const matchTextHi = item.matchedFactors.length > 0 ? item.matchedFactors.join(', ') : 'अच्छा बुनियादी कृषि मिलान।';

  return {
    id: r.id,
    name: r.name,
    suitabilityScore: item.score,
    suitabilityExplanation: {
      en: `Suitability calculated deterministically at ${item.score}% based on pH, season, texture, and regional agronomic rules.`,
      hi: `पीएच, मौसम, गठन और क्षेत्रीय कृषि नियमों के आधार पर उपयुक्तता का अनुमान ${item.score}% लगाया गया है।`,
    },
    idealSoil: r.idealSoil,
    waterRequirements: r.waterRequirements,
    season: r.seasons[0],
    nutrientConsiderations: r.nutrientConsiderations,
    risksAndLimitations: r.risksAndLimitations,
    whyRecommended: {
      en: `Key positive factors: ${matchTextEn}`,
      hi: `प्रमुख सकारात्मक कारक: ${matchTextHi}`,
    },
    expectedYieldEstimate: r.expectedYieldRange,
  };
}
