// Shared types for API layer
export type SoilSource = 'soilgrids' | 'manual' | 'demo';

export interface SoilProperty {
  name: string;
  value: number;
  unit: string;
  depth: string;
  uncertainty?: number;
}

export interface SoilProfile {
  location: { lat: number; lon: number; name?: string };
  source: SoilSource;
  retrievedAt: string;
  depthLabel: string;
  properties: SoilProperty[];
}

export interface CropRecommendationRequest {
  soil: {
    pH: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
    organicCarbon?: number;
    clay?: number;
    sand?: number;
    texture?: string;
    source: SoilSource;
  };
  location: { lat: number; lon: number; name?: string };
  season: 'Kharif' | 'Rabi' | 'Zaid';
  irrigation: 'rainfed' | 'partial' | 'full';
  category: 'cereals' | 'pulses' | 'oilseeds' | 'vegetables' | 'cash' | 'any';
  language: 'en' | 'hi';
}

export interface FertilizerAdviceRequest {
  soil: {
    pH: number;
    nitrogen?: number;
    phosphorus?: number;
    potassium?: number;
    organicCarbon?: number;
    texture?: string;
    source: SoilSource;
  };
  crop?: string;
  language: 'en' | 'hi';
}

export interface ApiError {
  error: string;
  message: string;
  details?: string;
}
