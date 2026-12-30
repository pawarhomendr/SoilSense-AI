/**
 * Deterministic agricultural rules engine for crop suitability.
 *
 * Scope: Central India / Madhya Pradesh cropping systems.
 * These are simplified, regionally-informed agronomic heuristics for a
 * preliminary decision-support tool — NOT a substitute for lab soil tests
 * or local agronomist advice. Ranges reflect common extension guidelines
 * for MP cropping systems (soybean, wheat, gram, maize, mustard, paddy etc.).
 */

export type Season = 'Kharif' | 'Rabi' | 'Zaid';
export type Irrigation = 'rainfed' | 'partial' | 'full';
export type Category = 'cereals' | 'pulses' | 'oilseeds' | 'vegetables' | 'cash' | 'any';

export interface CropRule {
  id: string;
  name: { en: string; hi: string };
  categories: Category[];
  seasons: Season[];
  irrigation: Irrigation[]; // minimum acceptable levels, ordered rainfed < partial < full
  pH: [number, number]; // tolerated pH window
  optimalPH: [number, number]; // scoring window
  texture: string[]; // suitable texture classes
  waterNeed: 'low' | 'medium' | 'high';
  baseScore: number; // agronomic fit baseline for MP region
  idealSoil: { en: string; hi: string };
  waterRequirements: { en: string; hi: string };
  nutrientConsiderations: { en: string; hi: string };
  risksAndLimitations: { en: string; hi: string };
  expectedYieldRange: { en: string; hi: string };
}

const RANK: Record<Irrigation, number> = { rainfed: 0, partial: 1, full: 2 };

export const CROP_RULES: CropRule[] = [
  {
    id: 'soybean',
    name: { en: 'Soybean', hi: 'सोयाबीन' },
    categories: ['oilseeds', 'cash'],
    seasons: ['Kharif'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [5.8, 8.0],
    optimalPH: [6.0, 7.5],
    texture: ['Clay', 'Clay Loam', 'Loam', 'Sandy Clay Loam', 'Sandy Loam'],
    waterNeed: 'medium',
    baseScore: 88,
    idealSoil: { en: 'Well-drained clay loam to loam, pH 6.0–7.5', hi: 'अच्छी जल निकासी वाली दोमट मिट्टी, pH 6.0–7.5' },
    waterRequirements: { en: 'Moderate — 450–700 mm, largely rainfed compatible', hi: 'मध्यम — 450–700 मिमी, वर्षा आधारित संगत' },
    nutrientConsiderations: { en: 'Rhizobium seed inoculation recommended; responds well to phosphorus; fixes its own nitrogen', hi: 'राइजोबियम बीज टीकाकरण अनुशंसित; फास्फोरस पर अच्छा प्रभाव; अपना नाइट्रोजन स्वयं स्थिर करता है' },
    risksAndLimitations: { en: 'Waterlogging damage during prolonged monsoon spells; collar rot in heavy wet soils', hi: 'लंबे मानसून में जलभराव से क्षति; भारी गीली मिट्टी में कॉलर रॉट' },
    expectedYieldRange: { en: '≈15–25 quintal/ha (rainfed), higher with irrigation', hi: '≈15–25 क्विंटल/हे (वर्षा आधारित), सिंचाई से अधिक' },
  },
  {
    id: 'wheat',
    name: { en: 'Wheat', hi: 'गेहूं' },
    categories: ['cereals'],
    seasons: ['Rabi'],
    irrigation: ['partial', 'full'],
    pH: [6.0, 8.5],
    optimalPH: [6.5, 7.8],
    texture: ['Clay', 'Clay Loam', 'Loam', 'Sandy Loam', 'Sandy Clay Loam'],
    waterNeed: 'high',
    baseScore: 86,
    idealSoil: { en: 'Fertile loam to clay loam with good drainage, pH 6.5–7.8', hi: 'उपजाऊ दोमट मिट्टी जिसमें अच्छी जल निकासी हो, pH 6.5–7.8' },
    waterRequirements: { en: 'High — 4–6 irrigations (~350–500 mm) for best yields', hi: 'उच्च — सर्वोत्तम उपज हेतु 4–6 सिंचाई (~350–500 मिमी)' },
    nutrientConsiderations: { en: 'Nitrogen top-dressing at crown root initiation (CRI) stage is critical', hi: 'ताज जड़ अवस्था (CRI) पर नाइट्रोजन की ऊपरी खुराक महत्वपूर्ण है' },
    risksAndLimitations: { en: 'Terminal heat stress in short winters; needs assured irrigation', hi: 'छोटी सर्दियों में अंतिम गर्मी का तनाव; विश्वसनीय सिंचाई आवश्यक' },
    expectedYieldRange: { en: '≈35–50 quintal/ha with irrigation', hi: 'सिंचाई के साथ ≈35–50 क्विंटल/हे' },
  },
  {
    id: 'chickpea',
    name: { en: 'Chickpea (Gram)', hi: 'चना' },
    categories: ['pulses'],
    seasons: ['Rabi'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [6.0, 8.5],
    optimalPH: [6.5, 8.0],
    texture: ['Clay', 'Clay Loam', 'Loam', 'Sandy Loam', 'Sandy Clay Loam'],
    waterNeed: 'low',
    baseScore: 84,
    idealSoil: { en: 'Medium to heavy soils retaining residual moisture, pH 6.0–8.0', hi: 'अवशिष्ट नमी बनाए रखने वाली मध्यम से भारी मिट्टी, pH 6.0–8.0' },
    waterRequirements: { en: 'Low — mostly residual moisture; 1 light irrigation if needed', hi: 'कम — अधिकतर अवशिष्ट नमी; आवश्यकता हो तो 1 हल्की सिंचाई' },
    nutrientConsiderations: { en: 'Fixes nitrogen; phosphorus at sowing and sulfur improve nodulation', hi: 'नाइट्रोजन स्थिरीकरण; बुवाई पर फास्फोरस और सल्फर से गांठें बेहतर' },
    risksAndLimitations: { en: 'Pod borer (Helicoverpa) pressure; wilt in waterlogged soils', hi: 'फली छेदक (हेलिकोवर्पा) का दबाव; जलभराव वाली मिट्टी में उकठा रोग' },
    expectedYieldRange: { en: '≈12–20 quintal/ha', hi: '≈12–20 क्विंटल/हे' },
  },
  {
    id: 'maize',
    name: { en: 'Maize', hi: 'मक्का' },
    categories: ['cereals', 'cash'],
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    irrigation: ['partial', 'full'],
    pH: [5.5, 8.0],
    optimalPH: [6.0, 7.5],
    texture: ['Loam', 'Clay Loam', 'Sandy Loam', 'Sandy Clay Loam'],
    waterNeed: 'high',
    baseScore: 82,
    idealSoil: { en: 'Deep, well-drained loam; avoid waterlogged fields', hi: 'गहरी, अच्छी जल निकासी वाली दोमट; जलभराव वाले खेत टालें' },
    waterRequirements: { en: 'High — 500–800 mm; critical at knee-high and tasseling', hi: 'उच्च — 500–800 मिमी; घुटने-ऊंचाई और गुच्छा निकलने पर महत्वपूर्ण' },
    nutrientConsiderations: { en: 'Heavy nitrogen feeder — split N doses at sowing, knee-high and tasseling', hi: 'नाइट्रोजन की अधिक मांग — बुवाई, घुटने-ऊंचाई और गुच्छे पर विभाजित खुराक' },
    risksAndLimitations: { en: 'Standing water stunts roots; fall armyworm is an emerging threat', hi: 'जमा पानी जड़ों को रोकता है; फॉल आर्मीवर्म उभरता खतरा' },
    expectedYieldRange: { en: '≈40–60 quintal/ha (hybrid, irrigated)', hi: '≈40–60 क्विंटल/हे (संकर, सिंचित)' },
  },
  {
    id: 'mustard',
    name: { en: 'Mustard', hi: 'सरसों' },
    categories: ['oilseeds'],
    seasons: ['Rabi'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [6.0, 8.5],
    optimalPH: [6.5, 8.0],
    texture: ['Loam', 'Sandy Loam', 'Clay Loam', 'Sandy Clay Loam'],
    waterNeed: 'low',
    baseScore: 80,
    idealSoil: { en: 'Light to medium loam soils, pH 6.5–8.0', hi: 'हल्की से मध्यम दोमट मिट्टी, pH 6.5–8.0' },
    waterRequirements: { en: 'Low — 2–3 irrigations (~250–400 mm)', hi: 'कम — 2–3 सिंचाई (~250–400 मिमी)' },
    nutrientConsiderations: { en: 'Sulfur is essential for oil content; N at sowing + branching stage', hi: 'तेल सामग्री के लिए सल्फर आवश्यक; बुवाई + शाखाओं के समय नाइट्रोजन' },
    risksAndLimitations: { en: 'Aphid outbreaks in cloudy humid winters', hi: 'बादल व नमी वाली सर्दियों में माहू (एफिड) का प्रकोप' },
    expectedYieldRange: { en: '≈14–22 quintal/ha', hi: '≈14–22 क्विंटल/हे' },
  },
  {
    id: 'gram_black',
    name: { en: 'Blackgram (Urad)', hi: 'उड़द' },
    categories: ['pulses'],
    seasons: ['Kharif', 'Zaid'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [6.0, 7.8],
    optimalPH: [6.5, 7.5],
    texture: ['Clay Loam', 'Loam', 'Clay', 'Sandy Clay Loam'],
    waterNeed: 'medium',
    baseScore: 76,
    idealSoil: { en: 'Water-retentive clay loam, pH 6.5–7.5', hi: 'नमी बनाए रखने वाली दोमट मिट्टी, pH 6.5–7.5' },
    waterRequirements: { en: 'Moderate — mostly rainfed; 1–2 supplemental irrigations', hi: 'मध्यम — अधिकतर वर्षा आधारित; 1–2 अतिरिक्त सिंचाई' },
    nutrientConsiderations: { en: 'Nitrogen-fixing; small starter N dose plus phosphorus improves yield', hi: 'नाइट्रोजन स्थिर करता है; थोड़ी प्रारंभिक N खुराक व फास्फोरस उपज बढ़ाता है' },
    risksAndLimitations: { en: 'Yellow mosaic virus; moisture stress during flowering', hi: 'पीला मोज़ेक वायरस; फूल आने के समय नमी की कमी' },
    expectedYieldRange: { en: '≈6–12 quintal/ha', hi: '≈6–12 क्विंटल/हे' },
  },
  {
    id: 'paddy',
    name: { en: 'Paddy Rice', hi: 'धान' },
    categories: ['cereals'],
    seasons: ['Kharif'],
    irrigation: ['partial', 'full'],
    pH: [5.5, 8.5],
    optimalPH: [6.0, 7.5],
    texture: ['Clay', 'Clay Loam', 'Loam'],
    waterNeed: 'high',
    baseScore: 74,
    idealSoil: { en: 'Water-retentive heavy soils; standing water tolerated', hi: 'पानी रोकने वाली भारी मिट्टी; जमा पानी सहन करती है' },
    waterRequirements: { en: 'Very high — 1,000–1,500 mm or frequent irrigation', hi: 'अत्यधिक — 1,000–1,500 मिमी या बार-बार सिंचाई' },
    nutrientConsiderations: { en: 'Split nitrogen (basal, tillering, panicle initiation); zinc deficiency common in MP', hi: 'विभाजित नाइट्रोजन (आधार, कल्ला, बाली); मध्य प्रदेश में जस्ते की कमी आम' },
    risksAndLimitations: { en: 'Unviable without abundant water; methane emissions; blast disease', hi: 'पर्याप्त पानी के बिना संभव नहीं; ब्लास्ट रोग का जोखिम' },
    expectedYieldRange: { en: '≈40–60 quintal/ha (irrigated)', hi: '≈40–60 क्विंटल/हे (सिंचित)' },
  },
  {
    id: 'groundnut',
    name: { en: 'Groundnut', hi: 'मूंगफली' },
    categories: ['oilseeds', 'cash'],
    seasons: ['Kharif', 'Zaid'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [6.0, 7.8],
    optimalPH: [6.3, 7.5],
    texture: ['Sandy Loam', 'Loam', 'Sandy Clay Loam'],
    waterNeed: 'medium',
    baseScore: 72,
    idealSoil: { en: 'Light, well-drained sandy loam; loose soil helps pod formation', hi: 'हल्की, अच्छी जल निकासी वाली बलुई दोमट; ढीली मिट्टी से फली बनती है' },
    waterRequirements: { en: 'Moderate — 500–700 mm; critical at pegging stage', hi: 'मध्यम — 500–700 मिमी; गांठ लगने के समय महत्वपूर्ण' },
    nutrientConsiderations: { en: 'Needs calcium at pegging (gypsum); nitrogen-fixing legume', hi: 'गांठ अवस्था पर कैल्शियम (जिप्सम) आवश्यक; नाइट्रोजन स्थिर करने वाली फसल' },
    risksAndLimitations: { en: 'Heavy clay hinders pod development; aflatoxin risk in drought-end stress', hi: 'भारी मिट्टी में फली विकास रुकता है; सूखे के अंत में एफ्लाटॉक्सिन जोखिम' },
    expectedYieldRange: { en: '≈15–25 quintal/ha (pods)', hi: '≈15–25 क्विंटल/हे (फली)' },
  },
  {
    id: 'onion',
    name: { en: 'Onion', hi: 'प्याज' },
    categories: ['vegetables', 'cash'],
    seasons: ['Rabi', 'Zaid'],
    irrigation: ['partial', 'full'],
    pH: [6.0, 7.8],
    optimalPH: [6.5, 7.5],
    texture: ['Loam', 'Sandy Loam', 'Clay Loam'],
    waterNeed: 'medium',
    baseScore: 70,
    idealSoil: { en: 'Friable loam free of stones; good drainage', hi: 'पत्थर रहित भुरभुरी दोमट; अच्छी जल निकासी' },
    waterRequirements: { en: 'Frequent light irrigations — ~350–550 mm total', hi: 'बार-बार हल्की सिंचाई — कुल ~350–550 मिमी' },
    nutrientConsiderations: { en: 'Moderate N with adequate K and S for bulb size and storage quality', hi: 'गांठ के आकार व भंडारण हेतु मध्यम N तथा पर्याप्त K और S' },
    risksAndLimitations: { en: 'Price volatility; purple blotch and thrips in humid spells', hi: 'बाजार भाव उतार-चढ़ाव; नमी में थ्रिप्स व बैंगनी धब्बा रोग' },
    expectedYieldRange: { en: '≈200–300 quintal/ha', hi: '≈200–300 क्विंटल/हे' },
  },
  {
    id: 'potato',
    name: { en: 'Potato', hi: 'आलू' },
    categories: ['vegetables', 'cash'],
    seasons: ['Rabi', 'Zaid'],
    irrigation: ['partial', 'full'],
    pH: [5.0, 7.5],
    optimalPH: [5.5, 6.8],
    texture: ['Sandy Loam', 'Loam', 'Sandy Clay Loam'],
    waterNeed: 'medium',
    baseScore: 70,
    idealSoil: { en: 'Loose sandy loam for uniform tubers; avoid heavy clay', hi: 'आलू के लिए ढीली बलुई दोमट; भारी मिट्टी टालें' },
    waterRequirements: { en: 'Regular moisture — 500–700 mm; critical at tuber initiation', hi: 'नियमित नमी — 500–700 मिमी; गांठ बनने पर महत्वपूर्ण' },
    nutrientConsiderations: { en: 'High potassium demand for tuber bulking; split nitrogen', hi: 'गांठ भरने हेतु पोटाश की अधिक जरूरत; नाइट्रोजन विभाजित करें' },
    risksAndLimitations: { en: 'Late blight in cool humid weather; cold storage dependence for price', hi: 'ठंडी नमी में लेट ब्लाइट; भाव हेतु ठंडे गोदाम की निर्भरता' },
    expectedYieldRange: { en: '≈250–350 quintal/ha', hi: '≈250–350 क्विंटल/हे' },
  },
  {
    id: 'sesame',
    name: { en: 'Sesame (Til)', hi: 'तिल' },
    categories: ['oilseeds'],
    seasons: ['Kharif', 'Zaid'],
    irrigation: ['rainfed', 'partial', 'full'],
    pH: [5.5, 8.0],
    optimalPH: [6.0, 7.5],
    texture: ['Sandy Loam', 'Loam', 'Sandy Clay Loam', 'Clay Loam'],
    waterNeed: 'low',
    baseScore: 68,
    idealSoil: { en: 'Well-drained light soils; drought hardy', hi: 'अच्छी जल निकासी वाली हल्की मिट्टी; सूखा सहनशील' },
    waterRequirements: { en: 'Low — 300–450 mm, mostly rainfed', hi: 'कम — 300–450 मिमी, अधिकतर वर्षा आधारित' },
    nutrientConsiderations: { en: 'Modest nutrient needs; responds to starter N and P on poor soils', hi: 'कम पोषक जरूरत; कमजोर मिट्टी में प्रारंभिक N व P से लाभ' },
    risksAndLimitations: { en: 'Shatters if harvest delayed; low-volume high-value crop', hi: 'कटाई में देरी से दाना झड़ता है; कम उपज व उच्च मूल्य फसल' },
    expectedYieldRange: { en: '≈4–8 quintal/ha', hi: '≈4–8 क्विंटल/हे' },
  },
];

export interface SoilInput {
  pH: number;
  nitrogen?: number; // g/kg
  phosphorus?: number; // mg/kg (available P2O5)
  potassium?: number; // mg/kg (available K2O)
  organicCarbon?: number; // g/kg
  clay?: number; // %
  sand?: number; // %
  texture?: string;
}

export interface ScoredCrop {
  rule: CropRule;
  score: number; // 0-100 deterministic
  matchedFactors: string[];
  penaltyFactors: string[];
}

/**
 * Deterministic suitability scoring:
 *  baseScore (regional agronomic fit)
 *  - hard filters: season, irrigation, pH window, texture family
 *  - +/– adjustments: pH optimality, N/P/K/OC sufficiency, water balance
 */
export function scoreCrops(
  soil: SoilInput,
  season: Season,
  irrigation: Irrigation,
  category: Category
): ScoredCrop[] {
  const results: ScoredCrop[] = [];

  for (const rule of CROP_RULES) {
    // Category preference filter ("any" passes all)
    if (category !== 'any' && !rule.categories.includes(category)) continue;

    // Season hard filter
    if (!rule.seasons.includes(season)) continue;

    // Irrigation hard filter: crop's minimum acceptable level must be <= available
    const minIrrigation = rule.irrigation[0];
    if (RANK[irrigation] < RANK[minIrrigation]) continue;

    // pH hard filter
    if (soil.pH < rule.pH[0] || soil.pH > rule.pH[1]) continue;

    // Texture soft filter (estimated class; soilgrids often gives partial texture)
    const texturePenalty = soil.texture && !rule.texture.includes(soil.texture);

    let score = rule.baseScore;
    const matchedFactors: string[] = [];
    const penaltyFactors: string[] = [];

    // pH optimality
    if (soil.pH >= rule.optimalPH[0] && soil.pH <= rule.optimalPH[1]) {
      score += 6;
      matchedFactors.push(`pH ${soil.pH} in optimal range ${rule.optimalPH[0]}–${rule.optimalPH[1]}`);
    } else {
      const dist = Math.min(
        Math.abs(soil.pH - rule.optimalPH[0]),
        Math.abs(soil.pH - rule.optimalPH[1])
      );
      const penalty = Math.min(8, dist * 3);
      score -= penalty;
      penaltyFactors.push(`pH ${soil.pH} outside optimal range (−${penalty.toFixed(0)})`);
    }

    if (texturePenalty) {
      score -= 5;
      penaltyFactors.push(`Texture ${soil.texture} not ideal (−5)`);
    } else if (soil.texture) {
      matchedFactors.push(`Texture ${soil.texture} suitable`);
    }

    // Nitrogen sufficiency (g/kg; SoilGrids total N — rough heuristics)
    if (soil.nitrogen !== undefined) {
      if (soil.nitrogen >= 1.0) {
        score += 3;
        matchedFactors.push('Adequate soil nitrogen (≥1.0 g/kg)');
      } else if (soil.nitrogen < 0.6) {
        const pen = rule.waterNeed === 'high' ? 6 : 3;
        score -= pen;
        penaltyFactors.push(`Low soil nitrogen (−${pen})`);
      }
    }

    // Phosphorus (mg/kg, Olsen-equivalent heuristics)
    if (soil.phosphorus !== undefined) {
      if (soil.phosphorus >= 12) {
        score += 3;
        matchedFactors.push('Adequate phosphorus (≥12 mg/kg)');
      } else if (soil.phosphorus < 6) {
        score -= 4;
        penaltyFactors.push('Low phosphorus (−4)');
      }
    }

    // Potassium (mg/kg)
    if (soil.potassium !== undefined) {
      if (soil.potassium >= 110) {
        score += 2;
        matchedFactors.push('Adequate potassium (≥110 mg/kg)');
      } else if (soil.potassium < 60) {
        score -= 3;
        penaltyFactors.push('Low potassium (−3)');
      }
    }

    // Organic carbon (g/kg)
    if (soil.organicCarbon !== undefined) {
      if (soil.organicCarbon >= 5) {
        score += 3;
        matchedFactors.push('Healthy organic carbon (≥5 g/kg)');
      } else if (soil.organicCarbon < 3) {
        score -= 3;
        penaltyFactors.push('Low organic carbon (−3)');
      }
    }

    // Water balance: water-hungry crop under rainfed-only conditions
    if (irrigation === 'rainfed' && rule.waterNeed === 'high') {
      score -= 6;
      penaltyFactors.push('High water need under rainfed conditions (−6)');
    }
    if (irrigation === 'full' && rule.waterNeed !== 'high') {
      score += 2;
      matchedFactors.push('Assured irrigation supports this crop');
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    results.push({ rule, score, matchedFactors, penaltyFactors });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 5);
}
