/**
 * Modular SoilDataProvider architecture.
 *
 * Providers fetch soil properties for a lat/lon. Providers must NEVER invent
 * values: if a provider cannot retrieve data it throws, and the caller falls
 * back to honest messaging / manual entry / demo mode.
 */

import type { SoilProperty, SoilProfile } from './types';

export interface SoilDataProvider {
  readonly name: string;
  isAvailable(): Promise<boolean>;
  getSoilProfile(lat: number, lon: number): Promise<SoilProfile>;
}

/** Simple fetch with hard timeout so serverless functions never hang. */
export async function fetchWithTimeout(
  url: string,
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * ISRIC SoilGrids REST API provider (https://rest.isric.org/soilgrids/v2.0).
 *
 * Notes verified against live API (Dec 2025):
 *  - phh2o        : mean x10  -> divide by 10, unit "pH"
 *  - nitrogen     : cg/kg     -> divide by 100, unit "g/kg"
 *  - soc          : dg/kg     -> divide by 10, unit "g/kg"
 *  - sand/clay    : g/kg      -> divide by 10, unit "%"
 *  - uncertainty  : same d_factor as the mean (Q0.05/Q0.95 half-width proxy)
 */
export class SoilGridsProvider implements SoilDataProvider {
  readonly name = 'soilgrids';
  private static readonly BASE = 'https://rest.isric.org/soilgrids/v2.0/properties/query';
  private static readonly PROPERTIES = ['phh2o', 'nitrogen', 'soc', 'sand', 'clay'] as const;
  private static readonly DEPTHS = ['0-5cm', '5-15cm'] as const;

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetchWithTimeout(
        `${SoilGridsProvider.BASE}?lat=23.25&lon=77.4&property=phh2o&depth=0-5cm&value=mean`,
        8000
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  async getSoilProfile(lat: number, lon: number): Promise<SoilProfile> {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon),
    });
    for (const p of SoilGridsProvider.PROPERTIES) params.append('property', p);
    for (const d of SoilGridsProvider.DEPTHS) params.append('depth', d);
    for (const v of ['mean', 'uncertainty']) params.append('value', v);

    const res = await fetchWithTimeout(`${SoilGridsProvider.BASE}?${params.toString()}`, 15000);
    if (!res.ok) {
      throw new Error(`SoilGrids responded ${res.status}`);
    }

    const json = (await res.json()) as SoilGridsResponse;
    const layers = json?.properties?.layers;
    if (!Array.isArray(layers) || layers.length === 0) {
      throw new Error('SoilGrids returned no layers');
    }

    const properties: SoilProperty[] = [];
    for (const layer of layers) {
      const meta = LAYER_META[layer.name];
      if (!meta || !layer.depths) continue;
      for (const depth of layer.depths) {
        const mean = depth.values?.mean;
        if (mean === null || mean === undefined) continue;
        properties.push({
          name: meta.label,
          value: mean / meta.dFactor,
          unit: meta.unit,
          depth: depth.label || 'unknown',
          uncertainty:
            depth.values?.uncertainty !== null && depth.values?.uncertainty !== undefined
              ? depth.values.uncertainty / meta.dFactor
              : undefined,
        });
      }
    }

    if (properties.length === 0) throw new Error('SoilGrids returned no usable values');

    return {
      location: { lat, lon },
      source: 'soilgrids',
      retrievedAt: new Date().toISOString(),
      depthLabel: '0-15cm (2 depths)',
      properties,
    };
  }
}

const LAYER_META: Record<string, { label: string; dFactor: number; unit: string }> = {
  phh2o: { label: 'Soil pH (water)', dFactor: 10, unit: 'pH' },
  nitrogen: { label: 'Total Nitrogen', dFactor: 100, unit: 'g/kg' },
  soc: { label: 'Soil Organic Carbon', dFactor: 10, unit: 'g/kg' },
  sand: { label: 'Sand', dFactor: 10, unit: '%' },
  clay: { label: 'Clay', dFactor: 10, unit: '%' },
};

interface SoilGridsResponse {
  properties?: {
    layers?: Array<{
      name: string;
      unit_measure?: { d_factor?: number; mapped_units?: string; target_units?: string };
      depths?: Array<{
        label?: string;
        range?: { top_depth: number; bottom_depth: number; unit_depth: string };
        values?: { mean?: number | null; uncertainty?: number | null; 'Q0.05'?: number | null; 'Q0.95'?: number | null };
      }>;
    }>;
  };
  query_time_s?: number;
}

export const soilGridsProvider = new SoilGridsProvider();

/** Helper: derive a simple texture class from sand/clay percentages (USDA triangle approximation). */
export function deriveTextureClass(sand?: number, clay?: number): string | null {
  if (sand === undefined || clay === undefined) return null;
  if (clay >= 40) return 'Clay';
  if (clay >= 27 && sand <= 45) return 'Clay Loam';
  if (clay >= 20 && sand > 45) return 'Sandy Clay Loam';
  if (clay < 20 && sand > 85) return 'Sand';
  if (clay < 20 && sand > 70) return 'Loamy Sand / Sandy Loam';
  if (clay < 27 && sand > 45) return 'Sandy Loam';
  return 'Loam';
}
