import { SoilData, CropRecommendation, FertilizerAdvice, LeafDiseaseAnalysis, SoilImageAnalysisResult } from '../types';

export const DEMO_SOIL_DATA: SoilData = {
  pH: 7.2,
  nitrogen: 115, // g/kg mapped or ~115 mg/kg available
  phosphorus: 18.5,
  potassium: 145.0,
  organicCarbon: 6.8, // g/kg
  clay: 38.5, // %
  sand: 26.0, // %
  silt: 35.5, // %
  texture: 'Clay Loam (कणमयी दोमट)',
  source: 'demo',
  depth: '0-15cm',
  uncertainty: 4,
  retrievedAt: new Date().toISOString(),
  locationName: 'Vidisha District, Madhya Pradesh (Demo Farm)',
  lat: 23.5252,
  lon: 77.8081,
};

export const DEMO_CROPS: CropRecommendation[] = [
  {
    id: 'soybean',
    name: { en: 'Soybean (सोयाबीन)', hi: 'सोयाबीन (Soybean)' },
    suitabilityScore: 94,
    suitabilityExplanation: {
      en: 'Ideal pH (6.5-7.5), high clay-loam water retention, and excellent climatic match for Kharif season in Madhya Pradesh.',
      hi: 'मध्य प्रदेश में खरीफ सीजन के लिए आदर्श पीएच (6.5-7.5), उच्च दोमट जल धारण क्षमता, और उत्कृष्ट जलवायु मिलान।'
    },
    idealSoil: { en: 'Well-drained clay loam to sandy loam, pH 6.0 - 7.5', hi: 'अच्छी तरह से सूखी दोमट मिट्टी, pH 6.0 - 7.5' },
    waterRequirements: { en: 'Moderate (450-700 mm). Rainfed compatible.', hi: 'मध्यम (450-700 मिमी)। वर्षा आधारित उपयुक्त।' },
    season: 'Kharif',
    nutrientConsiderations: { en: 'Requires adequate Phosphorus and Rhizobium inoculation; fixes atmospheric Nitrogen.', hi: 'पर्याप्त फास्फोरस और राइजोबियम टीकाकरण की आवश्यकता होती है।' },
    risksAndLimitations: { en: 'Sensitive to waterlogging during heavy monsoon spells; collar rot risk.', hi: 'भारी मानसून में जलभराव के प्रति संवेदनशील; कॉलर रॉट का जोखिम।' },
    whyRecommended: { en: 'Madhya Pradesh is India’s leading soybean producer. Your soil texture and pH match optimal agronomic parameters.', hi: 'मध्य प्रदेश भारत का प्रमुख सोयाबीन उत्पादक है। आपकी मिट्टी का गठन और पीएच इष्टतम है।' },
    expectedYieldEstimate: { en: '18 - 24 Quintals / Hectare', hi: '18 - 24 क्विंटल / हेक्टेयर' }
  },
  {
    id: 'wheat',
    name: { en: 'Wheat (गेहूं)', hi: 'गेहूं (Wheat)' },
    suitabilityScore: 91,
    suitabilityExplanation: {
      en: 'Favorable residual soil moisture and nutrient profile for Rabi season planting after Kharif harvest.',
      hi: 'खरीफ कटाई के बाद रबी सीजन की बुवाई के लिए अनुकूल मिट्टी की नमी और पोषक तत्व।'
    },
    idealSoil: { en: 'Fertile alluvial or clay loam, good drainage, pH 6.0 - 8.0', hi: 'उपजाऊ जलोढ़ या दोमट मिट्टी, अच्छा जल निकासी, pH 6.0 - 8.0' },
    waterRequirements: { en: '4-6 irrigation cycles (350-500 mm)', hi: '4-6 सिंचाई चक्र (350-500 मिमी)' },
    season: 'Rabi',
    nutrientConsiderations: { en: 'Responsive to Nitrogen and Phosphorus application at crown root initiation (CRI).', hi: 'ताज जड़ फुटाव (CRI) पर नाइट्रोजन और फास्फोरस के प्रति अत्यधिक संवेदनशील।' },
    risksAndLimitations: { en: 'Terminal heat stress if winter is unusually short.', hi: 'यदि सर्दी असामान्य रूप से छोटी हो तो टर्मिनल हीट स्ट्रेस का जोखिम।' },
    whyRecommended: { en: 'Excellent choice for Rabi rotation in central India with high market demand.', hi: 'मध्य भारत में रबी फसल चक्र और उच्च बाजार मांग के लिए उत्कृष्ट विकल्प।' },
    expectedYieldEstimate: { en: '35 - 45 Quintals / Hectare', hi: '35 - 45 क्विंटल / हेक्टेयर' }
  },
  {
    id: 'chickpea',
    name: { en: 'Chickpea / Gram (चना)', hi: 'चना (Chickpea / Gram)' },
    suitabilityScore: 88,
    suitabilityExplanation: {
      en: 'Thrives in residual soil moisture of clay-loam soils with minimal supplemental irrigation.',
      hi: 'न्यूनतम अतिरिक्त सिंचाई के साथ दोमट मिट्टी की अवशिष्ट नमी में अच्छी तरह पनपता है।'
    },
    idealSoil: { en: 'Medium to heavy soils, neutral pH 6.0 - 7.5', hi: 'मध्यम से भारी मिट्टी, तटस्थ pH 6.0 - 7.5' },
    waterRequirements: { en: 'Low (250-350 mm). Drought tolerant.', hi: 'कम (250-350 मिमी)। सूखा सहनशील।' },
    season: 'Rabi',
    nutrientConsiderations: { en: 'Low nitrogen requirement; benefits from phosphatic fertilizers at sowing.', hi: 'कम नाइट्रोजन आवश्यकता; बुवाई के समय फॉस्फेटिक उर्वरकों से लाभ।' },
    risksAndLimitations: { en: 'Vulnerable to pod borer (Heliothis) and wilt under stagnant moisture.', hi: 'फली छेदक (हेलियोथिस) और उकठा रोग के प्रति संवेदनशील।' },
    whyRecommended: { en: 'Fits perfectly into Madhya Pradesh pulse cultivation belts with low input cost.', hi: 'कम इनपुट लागत के साथ मध्य प्रदेश की दाल बेल्ट में पूरी तरह फिट बैठता है।' },
    expectedYieldEstimate: { en: '15 - 20 Quintals / Hectare', hi: '15 - 20 क्विंटल / हेक्टेयर' }
  },
  {
    id: 'maize',
    name: { en: 'Maize / Corn (मक्का)', hi: 'मक्का (Maize / Corn)' },
    suitabilityScore: 85,
    suitabilityExplanation: {
      en: 'Good adaptability to clay-loam soils with warm temperatures during early growth.',
      hi: 'प्रारंभिक वृद्धि के दौरान गर्म तापमान के साथ दोमट मिट्टी में अच्छी अनुकूलता।'
    },
    idealSoil: { en: 'Deep, fertile, well-drained loam to clay loam', hi: 'गहरी, उपजाऊ, अच्छी जल निकासी वाली दोमट मिट्टी' },
    waterRequirements: { en: 'Moderate to high (500-800 mm)', hi: 'मध्यम से उच्च (500-800 मिमी)' },
    season: 'Kharif',
    nutrientConsiderations: { en: 'Heavy feeder; requires split application of Nitrogen.', hi: 'भारी फीडर; नाइट्रोजन के विभाजित अनुप्रयोग की आवश्यकता होती है।' },
    risksAndLimitations: { en: 'Waterlogging can severely stunt root development.', hi: 'जलभराव जड़ के विकास को गंभीर रूप से बाधित कर सकता है।' },
    whyRecommended: { en: 'High yielding cash crop well suited to regional rainfall patterns.', hi: 'क्षेत्रीय वर्षा पैटर्न के अनुकूल उच्च उपज वाली नकदी फसल।' },
    expectedYieldEstimate: { en: '40 - 55 Quintals / Hectare', hi: '40 - 55 क्विंटल / हेक्टेयर' }
  },
  {
    id: 'mustard',
    name: { en: 'Mustard / Rapeseed (सरसों)', hi: 'सरसों (Mustard)' },
    suitabilityScore: 82,
    suitabilityExplanation: {
      en: 'Suited to cooler Rabi temperatures and moderate residual soil fertility.',
      hi: 'ठंडे रबी तापमान और मध्यम अवशिष्ट मिट्टी की उर्वरता के लिए उपयुक्त।'
    },
    idealSoil: { en: 'Light to medium loam soils, pH 6.5 - 7.5', hi: 'हल्की से मध्यम दोमट मिट्टी, pH 6.5 - 7.5' },
    waterRequirements: { en: 'Low to moderate (250-400 mm)', hi: 'कम से मध्यम (250-400 मिमी)' },
    season: 'Rabi',
    nutrientConsiderations: { en: 'Requires sulfur and adequate nitrogen for oil content development.', hi: 'तेल सामग्री के विकास के लिए सल्फर और पर्याप्त नाइट्रोजन की आवश्यकता होती है।' },
    risksAndLimitations: { en: 'Susceptible to aphid attacks during overcast winter days.', hi: 'बादल छाए रहने वाले सर्दियों के दिनों में माहू (एफिड) के हमलों के प्रति संवेदनशील।' },
    whyRecommended: { en: 'Reliable oilseed crop for Rabi rotation with robust market support.', hi: 'मजबूत बाजार समर्थन के साथ रबी फसल चक्र के लिए विश्वसनीय तिलहन फसल।' },
    expectedYieldEstimate: { en: '16 - 22 Quintals / Hectare', hi: '16 - 22 क्विंटल / हेक्टेयर' }
  }
];

export const DEMO_FERTILIZER_ADVICE: FertilizerAdvice = {
  soilSummary: {
    en: 'Your soil has a balanced pH of 7.2 with clay-loam texture providing good water retention. Nitrogen is moderate (115 g/kg), while Phosphorus and Potassium levels are optimal for staple food and oilseed crops.',
    hi: 'आपकी मिट्टी में 7.2 का संतुलित pH है और दोमट गठन अच्छी जल धारण क्षमता प्रदान करता है। नाइट्रोजन मध्यम (115 g/kg) है, जबकि फॉस्फोरस और पोटाश इष्टतम स्तर पर हैं।'
  },
  deficiencies: [
    {
      en: 'Mild Nitrogen depletion in surface layer (0-5cm) due to prior crop uptake.',
      hi: 'पिछली फसल के सेवन के कारण सतह की परत (0-5 सेमी) में हल्की नाइट्रोजन की कमी।'
    },
    {
      en: 'Slight Zinc deficiency potential common in central Indian vertisols.',
      hi: 'मध्य भारतीय काली मिट्टी में सामान्य रूप से हल्की जस्ता (जिंक) की कमी की संभावना।'
    }
  ],
  generalGuidance: {
    en: 'Apply fertilizers in split doses corresponding to critical crop stages (e.g., basal dose at sowing and top dressing at tillering/branching). Avoid broadcasting urea on dry soils.',
    hi: 'फसल के महत्वपूर्ण चरणों के अनुसार विभाजित खुराकों में उर्वरक लगाएं (जैसे बुवाई के समय आधार खुराक और कल्ले फूटने पर टॉप ड्रेसिंग)।'
  },
  organicAlternatives: [
    {
      en: 'Well-decomposed Farmyard Manure (FYM) @ 5-10 tonnes/hectare before land preparation.',
      hi: 'भूमि की तैयारी से पहले अच्छी तरह सड़ी हुई गोबर की खाद (FYM) @ 5-10 टन/हेक्टेयर।'
    },
    {
      en: 'Vermicompost @ 2.5 tonnes/hectare to improve soil microbial activity and organic carbon.',
      hi: 'मिट्टी की सूक्ष्मजीव गतिविधि और कार्बनिक कार्बन में सुधार के लिए वर्मीकंपोस्ट @ 2.5 टन/हेक्टेयर।'
    },
    {
      en: 'Bio-fertilizers (Azotobacter and PSB cultures) for seed treatment before sowing.',
      hi: 'बुवाई से पहले बीज उपचार के लिए जैव-उर्वरक (एजोटोबैक्टर और पीएसबी कल्चर)।'
    }
  ],
  applicationTips: [
    {
      en: 'Always test soil moisture before fertilizer application to prevent root burn.',
      hi: 'जड़ जलने से बचाने के लिए उर्वरक लगाने से पहले हमेशा मिट्टी की नमी की जांच करें।'
    },
    {
      en: 'Use neem-coated urea to slow down nitrogen release and improve nutrient use efficiency.',
      hi: 'नाइट्रोजन के निकलने को धीमा करने और दक्षता में सुधार के लिए नीम लेपित यूरिया का उपयोग करें।'
    }
  ],
  disclaimer: {
    en: 'Note: Regional estimates and general guidance cannot replace laboratory soil testing and localized agricultural expert advice.',
    hi: 'नोट: क्षेत्रीय अनुमान और सामान्य मार्गदर्शन प्रयोगशाला मिट्टी परीक्षण और स्थानीय कृषि विशेषज्ञ सलाह का स्थान नहीं ले सकते।'
  }
};

export const DEMO_LEAF_DISEASE: LeafDiseaseAnalysis = {
  diseaseName: {
    en: 'Soybean Rust / Bacterial Blight (Preliminary Observation)',
    hi: 'सोयाबीन रस्ट / बैक्टीरियल ब्लाइट (प्रारंभिक अवलोकन)'
  },
  confidence: 89,
  visibleSymptoms: [
    { en: 'Small brown-to-tan lesions with yellowish halos on lower leaves.', hi: 'निचली पत्तियों पर पीले halos के साथ छोटे भूरे-से-तन घाव।' },
    { en: 'Premature leaf yellowing and minor spotting observed.', hi: 'असमय पत्ती पीली पड़ना और मामूली धब्बे देखे गए।' }
  ],
  possibleCauses: [
    { en: 'High relative humidity combined with intermittent morning dew.', hi: 'उच्च सापेक्ष आर्द्रता और रुक-रुक कर सुबह की ओस।' },
    { en: 'Fungal spore dispersal under warm canopy conditions.', hi: 'गर्म छत्र परिस्थितियों में कवक बीजाणु प्रसार।' }
  ],
  safeManagementSuggestions: [
    { en: 'Remove and destroy severely affected lower leaves.', hi: 'गंभीर रूप से प्रभावित निचली पत्तियों को हटाकर नष्ट कर दें।' },
    { en: 'Ensure adequate plant spacing to improve air circulation.', hi: 'हवा के संचार में सुधार के लिए पर्याप्त पौधे की दूरी सुनिश्चित करें।' },
    { en: 'Consult local Krishi Vigyan Kendra (KVK) before applying copper-based fungicides.', hi: 'तांबे आधारित कवकनाशी लगाने से पहले स्थानीय कृषि विज्ञान केंद्र (KVK) से परामर्श करें।' }
  ],
  urgencyLevel: 'Medium',
  uncertaintyNote: {
    en: 'Visual image analysis is indicative only. Confirm with local agricultural extension officer before chemical treatment.',
    hi: 'दृश्य छवि विश्लेषण केवल सांकेतिक है। रासायनिक उपचार से पहले स्थानीय कृषि अधिकारी से पुष्टि करें।'
  }
};

export const DEMO_SOIL_IMAGE: SoilImageAnalysisResult = {
  apparentColor: {
    en: 'Dark Brown to Deep Black (Typical Vertisol / Black Cotton Soil)',
    hi: 'गहरा भूरा से गहरा काला (विशिष्ट काली कपासी मिट्टी)'
  },
  visibleTextureClues: {
    en: 'Fine-grained appearance with moderate aggregate structure and cracking tendency when dry.',
    hi: 'सूक्ष्म कणों वाली उपस्थिति और सूखने पर दरार पड़ने की प्रवृत्ति।'
  },
  organicMatterIndicators: {
    en: 'Medium-to-good organic carbon indicators visible from dark hue.',
    hi: 'गहरे रंग से दिखाई देने वाले मध्यम से अच्छे कार्बनिक पदार्थ संकेतक।'
  },
  visibleDebrisOrStones: {
    en: 'Minimal surface stones or visible crop residue debris.',
    hi: 'न्यूनतम सतह के पत्थर या दृश्य फसल अवशेष मलबा।'
  },
  disclaimer: {
    en: 'Qualitative visual assessment only. Cannot determine exact chemical pH, NPK or heavy metal composition.',
    hi: 'केवल गुणात्मक दृश्य मूल्यांकन। सटीक रासायनिक pH या NPK निर्धारित नहीं कर सकता।'
  }
};
