import { isAiConfigured, generateJson } from './_lib/aiService';
import { clientKey, rateLimit, jsonError, jsonOk, clampNumber } from './_lib/validate';

export const config = {
  runtime: 'edge',
};

interface FertilizerRequestBody {
  soil?: {
    pH?: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
    organicCarbon?: number;
    texture?: string;
    source?: 'soilgrids' | 'manual' | 'demo';
  };
  crop?: string;
  language?: 'en' | 'hi';
}

interface Advice {
  soilSummary: { en: string; hi: string };
  deficiencies: { en: string; hi: string }[];
  generalGuidance: { en: string; hi: string };
  organicAlternatives: { en: string; hi: string }[];
  applicationTips: { en: string; hi: string }[];
  disclaimer: { en: string; hi: string };
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return jsonError('Method not allowed. Use POST.', 405);

  const { ok } = rateLimit(clientKey(req), 15, 60_000);
  if (!ok) return jsonError('Too many requests. Please wait a minute.', 429);

  try {
    const body = (await req.json().catch(() => ({}))) as FertilizerRequestBody;

    const soil = {
      pH: clampNumber(body.soil?.pH, 3, 11) ?? 7.0,
      nitrogen: clampNumber(body.soil?.nitrogen, 0, 100),
      phosphorus: clampNumber(body.soil?.phosphorus, 0, 500),
      potassium: clampNumber(body.soil?.potassium, 0, 1000),
      organicCarbon: clampNumber(body.soil?.organicCarbon, 0, 100),
      texture: typeof body.soil?.texture === 'string' ? body.soil.texture.slice(0, 60) : undefined,
      source: body.soil?.source === 'soilgrids' ? 'soilgrids' : body.soil?.source === 'demo' ? 'demo' : 'manual',
    };
    const crop = typeof body.crop === 'string' ? body.crop.slice(0, 60) : undefined;

    // Rule-based deficiency screening (regional heuristics; NOT lab equivalent)
    const deficiencies: { key: string; en: string; hi: string }[] = [];

    if (soil.nitrogen !== undefined && soil.nitrogen < 0.6) {
      deficiencies.push({
        key: 'nitrogen',
        en: `Total nitrogen is low (${soil.nitrogen.toFixed(2)} g/kg) — crops will likely respond to nitrogen top-dressing.`,
        hi: `कुल नाइट्रोजन कम है (${soil.nitrogen.toFixed(2)} g/kg) — फसलों को नाइट्रोजन की ऊपरी खुराक से लाभ होगा।`,
      });
    }
    if (soil.phosphorus !== undefined && soil.phosphorus < 10) {
      deficiencies.push({
        key: 'phosphorus',
        en: `Available phosphorus appears low (${soil.phosphorus} mg/kg) — phosphatic fertilizer at sowing usually helps.`,
        hi: `उपलब्ध फास्फोरस कम प्रतीत होता है (${soil.phosphorus} mg/kg) — बुवाई के समय फास्फेटिक उर्वरक मदद करता है।`,
      });
    }
    if (soil.potassium !== undefined && soil.potassium < 80) {
      deficiencies.push({
        key: 'potassium',
        en: `Available potassium appears low (${soil.potassium} mg/kg) — consider potassic fertilizer for fruit/grain filling.`,
        hi: `उपलब्ध पोटाश कम प्रतीत होता है (${soil.potassium} mg/kg) — फल/दाना भरने हेतु पोटाशिक उर्वरक पर विचार करें।`,
      });
    }
    if (soil.organicCarbon !== undefined && soil.organicCarbon < 4) {
      deficiencies.push({
        key: 'organic-carbon',
        en: `Soil organic carbon is low (${soil.organicCarbon} g/kg) — add compost/FYM to build soil health over seasons.`,
        hi: `मिट्टी का कार्बनिक कार्बन कम है (${soil.organicCarbon} g/kg) — मिट्टी स्वास्थ्य हेतु कम्पोस्ट/एफवाईएम मिलाएं।`,
      });
    }
    if (soil.pH < 5.5) {
      deficiencies.push({
        key: 'acidity',
        en: `Soil is acidic (pH ${soil.pH}) — agricultural lime may be needed before sowing (verify with lab test).`,
        hi: `मिट्टी अम्लीय है (pH ${soil.pH}) — बुवाई से पहले कृषि चूना आवश्यक हो सकता है (प्रयोगशाला जांच से पुष्टि करें)।`,
      });
    } else if (soil.pH > 8.5) {
      deficiencies.push({
        key: 'alkalinity',
        en: `Soil is alkaline (pH ${soil.pH}) — gypsum/organic matter can help; phosphorus gets locked up in alkaline soils.`,
        hi: `मिट्टी क्षारीय है (pH ${soil.pH}) — जिप्सम/जैविक पदार्थ मदद कर सकते हैं; क्षारीय मिट्टी में फास्फोरस बंद हो जाता है।`,
      });
    }
    if (deficiencies.length === 0) {
      deficiencies.push({
        key: 'none',
        en: 'No major deficiencies flagged from the available values — maintain current nutrient management.',
        hi: 'उपलब्ध मानों से कोई बड़ी कमी नहीं दिखी — वर्तमान पोषक प्रबंधन जारी रखें।',
      });
    }

    const advice: Advice = {
      soilSummary: {
        en: `Soil pH ${soil.pH}${soil.texture ? `, ${soil.texture} texture` : ''}${
          soil.nitrogen !== undefined ? `, nitrogen ${soil.nitrogen} g/kg` : ''
        }${soil.phosphorus !== undefined ? `, phosphorus ${soil.phosphorus} mg/kg` : ''}${
          soil.potassium !== undefined ? `, potassium ${soil.potassium} mg/kg` : ''
        }${soil.organicCarbon !== undefined ? `, organic carbon ${soil.organicCarbon} g/kg` : ''}.`,
        hi: `मिट्टी pH ${soil.pH}${soil.texture ? `, ${soil.texture} गठन` : ''}${
          soil.nitrogen !== undefined ? `, नाइट्रोजन ${soil.nitrogen} g/kg` : ''
        }${soil.phosphorus !== undefined ? `, फास्फोरस ${soil.phosphorus} mg/kg` : ''}${
          soil.potassium !== undefined ? `, पोटाश ${soil.potassium} mg/kg` : ''
        }${soil.organicCarbon !== undefined ? `, कार्बनिक कार्बन ${soil.organicCarbon} g/kg` : ''}।`,
      },
      deficiencies: deficiencies.map((d) => ({ en: d.en, hi: d.hi })),
      generalGuidance: {
        en: 'Apply nutrients in split doses matched to crop growth stages, and prefer neem-coated urea. Re-test soil every 2–3 years.',
        hi: 'फसल की वृद्धि अवस्थाओं के अनुसार विभाजित खुराक में पोषक तत्व दें और नीम लेपित यूरिया को प्राथमिकता दें। हर 2–3 साल में मिट्टी जांचें।',
      },
      organicAlternatives: [
        {
          en: 'Well-decomposed Farmyard Manure (FYM): 5–10 t/ha before land preparation.',
          hi: 'अच्छी तरह सड़ी गोबर खाद (एफवाईएम): भूमि तैयारी से पहले 5–10 टन/हे।',
        },
        {
          en: 'Vermicompost: 2–3 t/ha to boost microbial activity and organic carbon.',
          hi: 'वर्मीकंपोस्ट: सूक्ष्मजीव गतिविधि व कार्बनिक कार्बन हेतु 2–3 टन/हे।',
        },
        {
          en: 'Bio-fertilizers: Rhizobium/Azotobacter seed treatment + PSB cultures.',
          hi: 'जैव-उर्वरक: राइजोबियम/एजोटोबैक्टर बीज उपचार + पीएसबी कल्चर।',
        },
      ],
      applicationTips: [
        {
          en: 'Never apply urea on dry soil without irrigation — it volatilizes and wastes nitrogen.',
          hi: 'सूखी मिट्टी पर बिना सिंचाई यूरिया न डालें — यह उड़ जाता है और नाइट्रोजन बर्बाद होता है।',
        },
        {
          en: 'Basal dose at sowing; top-dress nitrogen at critical stages (tillering, branching, flowering).',
          hi: 'बुवाई पर आधार खुराक; महत्वपूर्ण अवस्थाओं (कल्ला, शाखाएं, फूल) पर नाइट्रोजन की ऊपरी खुराक।',
        },
      ],
      disclaimer: {
        en: 'Regional screening estimates only — this does not replace laboratory soil testing and locally validated fertilizer recommendations.',
        hi: 'केवल क्षेत्रीय जांच अनुमान — यह प्रयोगशाला मिट्टी परीक्षण और स्थानीय रूप से मान्य उर्वरक अनुशंसाओं का विकल्प नहीं है।',
      },
    };

    // Optional AI narrative layer
    const aiAvailable = isAiConfigured();

    if (aiAvailable) {
      try {
        const prompt = `
Act as a careful agronomy advisor for Madhya Pradesh, India.
Soil values: pH ${soil.pH}${soil.nitrogen !== undefined ? `, total N ${soil.nitrogen} g/kg` : ' (not provided)'}${
          soil.phosphorus !== undefined ? `, available P ${soil.phosphorus} mg/kg` : ' (not provided)'
        }${soil.potassium !== undefined ? `, available K ${soil.potassium} mg/kg` : ' (not provided)'}${
          soil.organicCarbon !== undefined ? `, organic C ${soil.organicCarbon} g/kg` : ' (not provided)'
        }${soil.texture ? `, texture ${soil.texture}` : ''}${crop ? `, target crop: ${crop}` : ''}.

Screened deficiencies: ${deficiencies.map((d) => d.en).join(' | ')}

Return valid JSON exactly matching:
{
  "soilSummary": { "en": "1-2 sentence farmer-friendly summary", "hi": "same in simple Hindi" },
  "generalGuidance": { "en": "general nutrient management guidance (no exact dosages)", "hi": "same in simple Hindi" },
  "organicAlternatives": [ { "en": "one organic option", "hi": "same in Hindi" } ],
  "applicationTips": [ { "en": "one practical tip", "hi": "same in Hindi" } ]
}
Rules:
- NO exact fertilizer dosages (kg/ha) unless a lab soil test is available.
- NEVER claim these values replace lab testing.
- Farmer-friendly simple language.
- 2-3 organic alternatives, 2-3 tips.
`;
        const aiRes = await generateJson<Partial<Advice>>(prompt, { temperature: 0.4, maxOutputTokens: 1200 });
        if (aiRes.soilSummary) advice.soilSummary = aiRes.soilSummary;
        if (aiRes.generalGuidance) advice.generalGuidance = aiRes.generalGuidance;
        if (Array.isArray(aiRes.organicAlternatives) && aiRes.organicAlternatives.length > 0) {
          advice.organicAlternatives = aiRes.organicAlternatives;
        }
        if (Array.isArray(aiRes.applicationTips) && aiRes.applicationTips.length > 0) {
          advice.applicationTips = aiRes.applicationTips;
        }
      } catch {
        // keep deterministic advice if AI call fails
      }
    }

    return jsonOk({ advice, aiEnhanced: aiAvailable, source: soil.source });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Fertilizer advice failed';
    return jsonError('Failed to generate fertilizer advice', 500, msg);
  }
}