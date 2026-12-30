/**
 * Typed API client for SoilSense AI.
 * All AI/soil endpoints are server-side; the browser never sees the API key.
 */

import type { SoilProperty } from '../../../api/_lib/types';

declare const importMeta: { env: { DEV: boolean } };
// const API_BASE = importMeta.env.DEV ? '' : ''; // relative; Vite dev proxy + Vercel rewrite

async function postJSON<T>(url: string, body: unknown, timeoutMs = 30_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = (data as { message?: string }).message || `Request failed (${res.status})`;
      throw new ApiError(message, res.status);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

async function getJSON<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = (data as { message?: string }).message || `Request failed (${res.status})`;
      throw new ApiError(message, res.status);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ---------- Soil ----------

export interface SoilProfileResponse {
  profile: {
    location: { lat: number; lon: number };
    source: 'soilgrids';
    retrievedAt: string;
    depthLabel: string;
    properties: SoilProperty[];
  };
  derivedTexture: string | null;
}

export function fetchSoilGrids(lat: number, lon: number) {
  return postJSON<SoilProfileResponse>('/api/soil', { lat, lon }, 20_000);
}

// ---------- Crop recommendation ----------

export interface CropRecommendation {
  id: string;
  name: { en: string; hi: string };
  suitabilityScore: number;
  suitabilityExplanation: { en: string; hi: string };
  idealSoil: { en: string; hi: string };
  waterRequirements: { en: string; hi: string };
  season: string;
  nutrientConsiderations: { en: string; hi: string };
  risksAndLimitations: { en: string; hi: string };
  whyRecommended: { en: string; hi: string };
  expectedYieldEstimate: { en: string; hi: string };
}

export interface CropRecommendationResponse {
  season: string;
  irrigation: string;
  category: string;
  aiEnhanced: boolean;
  recommendations: CropRecommendation[];
}

export function requestCropRecommendations(payload: {
  soil: Record<string, unknown>;
  location: { lat?: number; lon?: number; name?: string };
  season: string;
  irrigation: string;
  category: string;
  language: string;
}) {
  return postJSON<CropRecommendationResponse>('/api/crop-recommendation', payload, 45_000);
}

// ---------- Fertilizer ----------

export interface FertilizerAdvice {
  soilSummary: { en: string; hi: string };
  deficiencies: { en: string; hi: string }[];
  generalGuidance: { en: string; hi: string };
  organicAlternatives: { en: string; hi: string }[];
  applicationTips: { en: string; hi: string }[];
  disclaimer: { en: string; hi: string };
}

export interface FertilizerResponse {
  advice: FertilizerAdvice;
  aiEnhanced: boolean;
  source: string;
}

export function requestFertilizerAdvice(payload: {
  soil: Record<string, unknown>;
  crop?: string;
  language: string;
}) {
  return postJSON<FertilizerResponse>('/api/fertilizer-advice', payload, 45_000);
}

// ---------- Leaf analysis ----------

export interface LeafAnalysisResult {
  diseaseName: { en: string; hi: string };
  confidence: number;
  visibleSymptoms: { en: string; hi: string }[];
  possibleCauses: { en: string; hi: string }[];
  safeManagementSuggestions: { en: string; hi: string }[];
  urgencyLevel: 'Low' | 'Medium' | 'High';
  uncertaintyNote: { en: string; hi: string };
  isCropLeaf: boolean;
}

export function requestLeafAnalysis(imageBase64: string, mimeType: string, crop?: string) {
  return postJSON<{ analysis: LeafAnalysisResult; aiPowered: boolean }>(
    '/api/leaf-analysis',
    { imageBase64, mimeType, crop },
    60_000
  );
}

// ---------- Soil image analysis ----------

export interface SoilImageResult {
  apparentColor: { en: string; hi: string };
  visibleTextureClues: { en: string; hi: string };
  organicMatterIndicators: { en: string; hi: string };
  visibleDebrisOrStones: { en: string; hi: string };
  isSoilImage: boolean;
}

export function requestSoilImageAnalysis(imageBase64: string, mimeType: string) {
  return postJSON<{
    analysis: SoilImageResult;
    disclaimer: { en: string; hi: string };
    aiPowered: boolean;
  }>('/api/soil-image-analysis', { imageBase64, mimeType }, 60_000);
}

// ---------- Health ----------

export function checkHealth() {
  return getJSON<{
    status: string;
    time: string;
    services: { ai: string; soilgrids: string };
  }>('/api/health', 12_000);
}

// ---------- Demo mode ----------

export function saveSoilProfile(profile: Record<string, unknown>) {
  localStorage.setItem('soilsense-soil-profile', JSON.stringify(profile));
}

export interface SoilProfileData {
  pH?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  organicCarbon?: number;
  sand?: number;
  clay?: number;
  texture?: string;
  source?: string;
  lat?: number;
  lon?: number;
  locationName?: string;
  retrievedAt?: string;
}

export function loadSoilProfile(): SoilProfileData | null {
  const raw = localStorage.getItem('soilsense-soil-profile');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SoilProfileData;
  } catch {
    return null;
  }
}

export function saveRecentAnalysis(entry: Record<string, unknown>) {
  const raw = localStorage.getItem('soilsense-recent');
  const list: Record<string, unknown>[] = raw ? JSON.parse(raw) : [];
  list.unshift({ ...entry, at: new Date().toISOString() });
  localStorage.setItem('soilsense-recent', JSON.stringify(list.slice(0, 20)));
}

export function loadRecentAnalyses(): Record<string, unknown>[] {
  const raw = localStorage.getItem('soilsense-recent');
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
