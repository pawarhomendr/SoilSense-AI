import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Navigation,
  RefreshCw,
  Database,
  PencilLine,
  PlayCircle,
  Save,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import { fetchSoilGrids, saveSoilProfile, ApiError } from '@/services/api';
import { DEMO_SOIL_DATA } from '@/utils/mockData';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { LocationMap } from '@/components/LocationMap';

interface PropertyRow {
  name: string;
  value: number;
  unit: string;
  depth: string;
  uncertainty?: number;
}

interface SoilProfileState {
  lat: number;
  lon: number;
  source: 'soilgrids' | 'manual' | 'demo';
  retrievedAt: string;
  depthLabel: string;
  properties: PropertyRow[];
  derivedTexture?: string | null;
  locationName?: string;
}

const SoilAnalysisPage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';
  const navigate = useNavigate();
  const geo = useGeolocation();

  const [profile, setProfile] = useState<SoilProfileState | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Manual entry state
  const [manual, setManual] = useState({
    pH: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    organicCarbon: '',
    lat: '',
    lon: '',
  });

  const detectLocation = () => {
    setError(null);
    geo.detect(async (lat, lon) => {
      setProfile((p) => (p ? { ...p, lat, lon } : p));
      await handleFetchSoilGrids(lat, lon);
    });
  };

  const handleFetchSoilGrids = async (lat?: number, lon?: number) => {
    const la = lat ?? Number(manual.lat);
    const lo = lon ?? Number(manual.lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo) || (lat === undefined && !manual.lat)) {
      setError(isHindi ? 'कृपया पहले स्थान चुनें या निर्देशांक दर्ज करें।' : 'Please select a location or enter coordinates first.');
      return;
    }

    setFetching(true);
    setError(null);
    try {
      const res = await fetchSoilGrids(la, lo);
      setProfile({
        lat: res.profile.location.lat,
        lon: res.profile.location.lon,
        source: 'soilgrids',
        retrievedAt: res.profile.retrievedAt,
        depthLabel: res.profile.depthLabel,
        properties: res.profile.properties,
        derivedTexture: res.derivedTexture,
        locationName: `${la.toFixed(3)}, ${lo.toFixed(3)}`,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        setError(isHindi ? t.soilAnalysis.soilGridsError : 'SoilGrids API unavailable. Try manual entry or Demo Mode.');
      } else {
        setError(isHindi ? 'मिट्टी डेटा प्राप्त करने में विफल। कृपया पुनः प्रयास करें।' : 'Failed to fetch soil data. Please retry.');
      }
    } finally {
      setFetching(false);
    }
  };

  const handleSaveManual = () => {
    const pH = Number(manual.pH);
    if (!Number.isFinite(pH) || pH < 3 || pH > 11) {
      setError(isHindi ? 'कृपया 3-11 के बीच मान्य pH दर्ज करें।' : 'Please enter a valid pH between 3 and 11.');
      return;
    }

    const lat = Number(manual.lat) || 23.25;
    const lon = Number(manual.lon) || 77.4;

    setProfile({
      lat,
      lon,
      source: 'manual',
      retrievedAt: new Date().toISOString(),
      depthLabel: isHindi ? 'किसान प्रविष्टि' : 'Farmer entry',
      locationName: manual.lat ? `${lat.toFixed(3)}, ${lon.toFixed(3)}` : isHindi ? 'मैनुअल स्थान' : 'Manual location',
      properties: [
        { name: isHindi ? 'पीएच (pH)' : 'Soil pH', value: pH, unit: 'pH', depth: isHindi ? 'प्रयोगशाला' : 'Lab test' },
        ...(manual.nitrogen ? [{ name: isHindi ? 'नाइट्रोजन' : 'Nitrogen (N)', value: Number(manual.nitrogen), unit: 'g/kg', depth: isHindi ? 'प्रयोगशाला' : 'Lab test' }] : []),
        ...(manual.phosphorus ? [{ name: isHindi ? 'फास्फोरस' : 'Phosphorus (P)', value: Number(manual.phosphorus), unit: 'mg/kg', depth: isHindi ? 'प्रयोगशाला' : 'Lab test' }] : []),
        ...(manual.potassium ? [{ name: isHindi ? 'पोटाश' : 'Potassium (K)', value: Number(manual.potassium), unit: 'mg/kg', depth: isHindi ? 'प्रयोगशाला' : 'Lab test' }] : []),
        ...(manual.organicCarbon ? [{ name: isHindi ? 'कार्बनिक कार्बन' : 'Organic Carbon', value: Number(manual.organicCarbon), unit: 'g/kg', depth: isHindi ? 'प्रयोगशाला' : 'Lab test' }] : []),
      ],
      derivedTexture: null,
    });
    setError(null);
  };

  const handleDemo = () => {
    setProfile({
      lat: DEMO_SOIL_DATA.lat,
      lon: DEMO_SOIL_DATA.lon,
      source: 'demo',
      retrievedAt: new Date().toISOString(),
      depthLabel: DEMO_SOIL_DATA.depth,
      locationName: DEMO_SOIL_DATA.locationName,
      derivedTexture: 'Clay Loam',
      properties: [
        { name: isHindi ? 'पीएच (pH)' : 'Soil pH', value: DEMO_SOIL_DATA.pH, unit: 'pH', depth: DEMO_SOIL_DATA.depth },
        { name: isHindi ? 'नाइट्रोजन' : 'Nitrogen (N)', value: DEMO_SOIL_DATA.nitrogen, unit: 'g/kg', depth: DEMO_SOIL_DATA.depth },
        { name: isHindi ? 'फास्फोरस' : 'Phosphorus (P)', value: DEMO_SOIL_DATA.phosphorus, unit: 'mg/kg', depth: DEMO_SOIL_DATA.depth },
        { name: isHindi ? 'पोटाश' : 'Potassium (K)', value: DEMO_SOIL_DATA.potassium, unit: 'mg/kg', depth: DEMO_SOIL_DATA.depth },
        { name: isHindi ? 'कार्बनिक कार्बन' : 'Organic Carbon', value: DEMO_SOIL_DATA.organicCarbon, unit: 'g/kg', depth: DEMO_SOIL_DATA.depth },
      ],
    });
    setError(null);
  };

  const handleSaveProfile = () => {
    if (!profile) return;
    const p = profile.properties;
    const getVal = (name: string) => p.find((x) => x.name.includes(name))?.value;

    const soilProfile = {
      pH: profile.source === 'soilgrids' ? getVal('pH') : p[0]?.value,
      nitrogen: getVal('Nitrogen') ?? getVal('नाइट्रोजन'),
      phosphorus: getVal('Phosphorus') ?? getVal('फास्फोरस'),
      potassium: getVal('Potassium') ?? getVal('पोटाश'),
      organicCarbon: getVal('Organic') ?? getVal('कार्बनिक'),
      texture: profile.derivedTexture || undefined,
      source: profile.source,
      lat: profile.lat,
      lon: profile.lon,
      locationName: profile.locationName,
      retrievedAt: profile.retrievedAt,
    };

    saveSoilProfile(soilProfile);
    navigate('/dashboard');
  };

  const sourceLabel = (source: SoilProfileState['source']) =>
    source === 'soilgrids' ? t.common.sourceSoilGrids : source === 'demo' ? t.common.sourceDemo : t.common.sourceManual;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.soilAnalysis.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.soilAnalysis.subtitle}</p>
      </div>

      {error && (
        <Alert variant="warning" icon={<AlertTriangle className="h-5 w-5" />} title={isHindi ? 'संभावित समस्या' : 'Attention'}>
          {error}
        </Alert>
      )}

      {/* GPS Section */}
      <Card>
        <CardHeader
          icon={<Navigation className="h-5 w-5" />}
          title={isHindi ? '1. जीपीएस स्थान' : '1. GPS Location'}
          subtitle={isHindi ? 'ब्राउज़र अनुमति दें — हम आपके निर्देशांक लेंगे और SoilGrids डेटा प्राप्त करेंगे।' : 'Grant browser permission — we take your coordinates and fetch SoilGrids data.'}
        />
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={detectLocation} isLoading={geo.loading || fetching} icon={<MapPin className="h-4 w-4" />}>
              {geo.loading ? t.soilAnalysis.fetchingGps : t.soilAnalysis.detectGps}
            </Button>
            {profile && profile.source === 'soilgrids' && (
              <Button variant="outline" onClick={() => handleFetchSoilGrids()} isLoading={fetching} icon={<RefreshCw className="h-4 w-4" />}>
                {isHindi ? 'SoilGrids रिफ्रेश' : 'Refresh SoilGrids'}
              </Button>
            )}
          </div>

          {geo.error && (
            <Alert variant="warning" title={isHindi ? 'स्थान त्रुटि' : 'Location error'}>
              {geo.error}
            </Alert>
          )}

          {/* Manual coordinates fallback */}
          <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-surface-100">
            <Input
              label={isHindi ? 'अक्षांश (Latitude)' : 'Latitude'}
              type="number"
              step="0.0001"
              placeholder="23.2599"
              value={manual.lat}
              onChange={(e) => setManual({ ...manual, lat: e.target.value })}
              hint={isHindi ? '−90 से 90' : '−90 to 90'}
            />
            <Input
              label={isHindi ? 'देशांतर (Longitude)' : 'Longitude'}
              type="number"
              step="0.0001"
              placeholder="77.4126"
              value={manual.lon}
              onChange={(e) => setManual({ ...manual, lon: e.target.value })}
              hint={isHindi ? '−180 से 180' : '−180 to 180'}
            />
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleFetchSoilGrids()}
                isLoading={fetching}
                icon={<Database className="h-4 w-4" />}
              >
                {t.soilAnalysis.fetchSoilGrids}
              </Button>
            </div>
          </div>

          {profile && (
            <div className="pt-2">
              <LocationMap lat={profile.lat} lon={profile.lon} label={isHindi ? 'चयनित स्थान' : 'Selected location'} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual entry */}
      <Card>
        <CardHeader
          icon={<PencilLine className="h-5 w-5" />}
          title={isHindi ? '2. मैनुअल प्रविष्टि (प्रयोगशाला रिपोर्ट)' : '2. Manual Entry (Lab Report)'}
          subtitle={isHindi ? 'प्रयोगशाला रिपोर्ट मान दर्ज करें — ये SoilGrids अनुमानों से अधिक सटीक होते हैं।' : 'Enter laboratory report values — these are more accurate than SoilGrids estimates.'}
        />
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Input label="pH" type="number" step="0.1" placeholder="7.2" value={manual.pH} onChange={(e) => setManual({ ...manual, pH: e.target.value })} />
            <Input label={isHindi ? 'नाइट्रोजन (g/kg)' : 'Nitrogen (g/kg)'} type="number" step="0.01" placeholder="0.85" value={manual.nitrogen} onChange={(e) => setManual({ ...manual, nitrogen: e.target.value })} />
            <Input label={isHindi ? 'फास्फोरस (mg/kg)' : 'Phosphorus (mg/kg)'} type="number" step="0.1" placeholder="14.5" value={manual.phosphorus} onChange={(e) => setManual({ ...manual, phosphorus: e.target.value })} />
            <Input label={isHindi ? 'पोटाश (mg/kg)' : 'Potassium (mg/kg)'} type="number" step="0.1" placeholder="180" value={manual.potassium} onChange={(e) => setManual({ ...manual, potassium: e.target.value })} />
            <Input label={isHindi ? 'कार्बनिक कार्बन (g/kg)' : 'Organic Carbon (g/kg)'} type="number" step="0.1" placeholder="5.2" value={manual.organicCarbon} onChange={(e) => setManual({ ...manual, organicCarbon: e.target.value })} />
          </div>
          <Button variant="secondary" onClick={handleSaveManual} icon={<Save className="h-4 w-4" />}>
            {isHindi ? 'मैनुअल प्रोफ़ाइल बनाएं' : 'Create Manual Profile'}
          </Button>
        </CardContent>
      </Card>

      {/* Demo mode */}
      <Card className="border-purple-200">
        <CardHeader
          icon={<PlayCircle className="h-5 w-5" />}
          title={isHindi ? '3. डेमो मोड (मध्य प्रदेश का काल्पनिक फार्म)' : '3. Demo Mode (Fictional MP Farm)'}
          subtitle={isHindi ? 'केवल प्रदर्शन के लिए — ये वास्तविक GPS माप नहीं हैं।' : 'For demonstration only — these are NOT actual GPS measurements.'}
          className="[&>div:first-child]:text-purple-800"
        />
        <CardContent>
          <Alert variant="demo" className="mb-3">
            {isHindi
              ? 'डेमो डेटा विदिशा जिले के एक काल्पनिक फार्म का प्रतिनिधित्व करता है। सभी मान नमूने हैं, वास्तविक माप नहीं।'
              : 'Demo data represents a fictional farm in Vidisha district. All values are samples, not real measurements.'}
          </Alert>
          <Button variant="secondary" onClick={handleDemo} icon={<PlayCircle className="h-4 w-4" />}>
            {t.soilAnalysis.demoToggle}
          </Button>
        </CardContent>
      </Card>

      {/* Results table */}
      {profile && (
        <Card>
          <CardHeader
            icon={<Database className="h-5 w-5" />}
            title={isHindi ? 'मिट्टी प्रोफ़ाइल' : 'Soil Profile'}
            subtitle={`${profile.locationName} · ${profile.depthLabel}`}
          />
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={sourceLabel(profile.source)} variant={profile.source === 'demo' ? 'demo' : profile.source === 'soilgrids' ? 'info' : 'neutral'} />
              <span className="text-xs text-surface-400">
                {isHindi ? 'प्राप्ति समय' : 'Retrieved'}: {new Date(profile.retrievedAt).toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN')}
              </span>
              {profile.derivedTexture && (
                <StatusBadge label={isHindi ? `गठन: ${profile.derivedTexture}` : `Texture: ${profile.derivedTexture}`} variant="success" />
              )}
            </div>

            {profile.source === 'soilgrids' && (
              <Alert variant="info" icon={<Info className="h-4 w-4" />}>
                {isHindi
                  ? 'SoilGrids मान ISRIC द्वारा बनाए गए स्थानिक मॉडल के अनुमान हैं (प्रत्यक्ष माप नहीं)। अनिश्चितता 90% विश्वास अंतराल के करीब है।'
                  : 'SoilGrids values are spatial model estimates from ISRIC (not direct measurements). Uncertainty approximates a 90% confidence interval.'}
              </Alert>
            )}
            {profile.source === 'demo' && (
              <Alert variant="demo" icon={<Info className="h-4 w-4" />}>
                {isHindi ? 'डेमो मोड सक्रिय — ये डेटा काल्पनिक हैं।' : 'Demo mode active — this data is fictional.'}
              </Alert>
            )}

            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-sm min-w-[540px]">
                <thead>
                  <tr className="text-left text-xs text-surface-400 uppercase tracking-wide border-b border-surface-200">
                    <th className="pb-2 pr-4 font-medium">{t.soilAnalysis.tableHeader}</th>
                    <th className="pb-2 pr-4 font-medium">{t.soilAnalysis.measuredValue}</th>
                    <th className="pb-2 pr-4 font-medium">{t.soilAnalysis.units}</th>
                    <th className="pb-2 pr-4 font-medium">{t.soilAnalysis.depth}</th>
                    <th className="pb-2 font-medium">{t.soilAnalysis.uncertainty}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {profile.properties.map((prop, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 font-medium text-surface-800">{prop.name}</td>
                      <td className="py-2.5 pr-4 font-display font-semibold text-primary-700">{prop.value}</td>
                      <td className="py-2.5 pr-4 text-surface-500">{prop.unit}</td>
                      <td className="py-2.5 pr-4 text-surface-500">{prop.depth}</td>
                      <td className="py-2.5 text-surface-500">{prop.uncertainty !== undefined ? `± ${prop.uncertainty}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={handleSaveProfile} icon={<CheckCircle2 className="h-4 w-4" />}>
                {t.soilAnalysis.saveSoil}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!profile && !fetching && (
        <Card>
          <EmptyState
            icon={<MapPin className="h-8 w-8" />}
            title={isHindi ? 'मिट्टी प्रोफ़ाइल बनाएं' : 'Create a soil profile'}
            description={
              isHindi
                ? 'जीपीएस का उपयोग करें, निर्देशांक दर्ज करें, प्रयोगशाला मान भरें, या डेमो मोड आज़माएं।'
                : 'Use GPS, enter coordinates, fill lab values, or try Demo Mode.'
            }
          />
        </Card>
      )}

      {fetching && (
        <Card className="p-8">
          <LoadingSpinner label={isHindi ? 'SoilGrids से मिट्टी डेटा प्राप्त किया जा रहा है...' : 'Retrieving soil data from SoilGrids...'} />
        </Card>
      )}
    </div>
  );
};

export { SoilAnalysisPage };