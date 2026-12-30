export type Language = 'en' | 'hi';

export interface SoilData {
  pH: number;
  nitrogen: number; // g/kg or mg/kg
  phosphorus: number; // mg/kg
  potassium: number; // mg/kg
  organicCarbon: number; // g/kg or %
  clay: number; // %
  sand: number; // %
  silt: number; // %
  texture: string;
  source: 'soilgrids' | 'manual' | 'demo';
  depth: string;
  uncertainty?: number;
  retrievedAt: string;
  locationName: string;
  lat: number;
  lon: number;
}

export interface CropRecommendation {
  id: string;
  name: { en: string; hi: string };
  suitabilityScore: number; // 0 - 100
  suitabilityExplanation: { en: string; hi: string };
  idealSoil: { en: string; hi: string };
  waterRequirements: { en: string; hi: string };
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'All Season';
  nutrientConsiderations: { en: string; hi: string };
  risksAndLimitations: { en: string; hi: string };
  whyRecommended: { en: string; hi: string };
  expectedYieldEstimate: { en: string; hi: string };
}

export interface FertilizerAdvice {
  soilSummary: { en: string; hi: string };
  deficiencies: { en: string; hi: string }[];
  generalGuidance: { en: string; hi: string };
  organicAlternatives: { en: string; hi: string }[];
  applicationTips: { en: string; hi: string }[];
  disclaimer: { en: string; hi: string };
}

export interface LeafDiseaseAnalysis {
  diseaseName: { en: string; hi: string };
  confidence: number;
  visibleSymptoms: { en: string; hi: string }[];
  possibleCauses: { en: string; hi: string }[];
  safeManagementSuggestions: { en: string; hi: string }[];
  urgencyLevel: 'Low' | 'Medium' | 'High';
  uncertaintyNote: { en: string; hi: string };
}

export interface SoilImageAnalysisResult {
  apparentColor: { en: string; hi: string };
  visibleTextureClues: { en: string; hi: string };
  organicMatterIndicators: { en: string; hi: string };
  visibleDebrisOrStones: { en: string; hi: string };
  disclaimer: { en: string; hi: string };
}
