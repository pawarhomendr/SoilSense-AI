import React, { useState } from 'react';
import {
  Sprout,
  Droplets,
  Layers,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Info,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { requestCropRecommendations, loadSoilProfile, saveRecentAnalysis, ApiError } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface CropRec {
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

const CropRecommendationPage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';
  const soil = loadSoilProfile();

  const [season, setSeason] = useState('Kharif');
  const [irrigation, setIrrigation] = useState('partial');
  const [category, setCategory] = useState('any');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CropRec[] | null>(null);
  const [aiEnhanced, setAiEnhanced] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await requestCropRecommendations({
        soil: {
          pH: soil?.pH ?? 7,
          nitrogen: soil?.nitrogen,
          phosphorus: soil?.phosphorus,
          potassium: soil?.potassium,
          organicCarbon: soil?.organicCarbon,
          sand: soil?.sand,
          clay: soil?.clay,
          texture: soil?.texture,
          source: (soil?.source as string) || 'manual',
        },
        location: { lat: soil?.lat, lon: soil?.lon, name: soil?.locationName },
        season,
        irrigation,
        category,
        language: isHindi ? 'hi' : 'en',
      });
      setResults(res.recommendations);
      setAiEnhanced(res.aiEnhanced);
      saveRecentAnalysis({
        type: 'crop',
        title: isHindi ? `फसल सुझाव — ${season}` : `Crop advice — ${season}`,
        demo: soil?.source === 'demo',
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : isHindi
          ? 'अनुशंसाएँ उत्पन्न करने में विफल।'
          : 'Failed to generate recommendations.'
      );
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) =>
    score >= 85 ? 'text-primary-600' : score >= 70 ? 'text-lime-600' : score >= 55 ? 'text-amber-600' : 'text-red-500';

  const seasonOptions = [
    { value: 'Kharif', label: t.cropRec.kharif },
    { value: 'Rabi', label: t.cropRec.rabi },
    { value: 'Zaid', label: t.cropRec.zaid },
  ];

  const irrigationOptions = [
    { value: 'rainfed', label: isHindi ? 'केवल वर्षा (Rainfed)' : 'Rainfed only' },
    { value: 'partial', label: isHindi ? 'आंशिक सिंचाई (1-3)' : 'Partial (1–3 irrigations)' },
    { value: 'full', label: isHindi ? 'पूर्ण सिंचाई (4+)' : 'Full irrigation (4+)' },
  ];

  const categoryOptions = [
    { value: 'any', label: isHindi ? 'सभी फसलें' : 'All crops' },
    { value: 'cereals', label: isHindi ? 'अनाज' : 'Cereals' },
    { value: 'pulses', label: isHindi ? 'दालें' : 'Pulses' },
    { value: 'oilseeds', label: isHindi ? 'तिलहन' : 'Oilseeds' },
    { value: 'vegetables', label: isHindi ? 'सब्जियां' : 'Vegetables' },
    { value: 'cash', label: isHindi ? 'नकदी फसल' : 'Cash crops' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.cropRec.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.cropRec.subtitle}</p>
      </div>

      {/* Current soil context */}
      <Alert variant="info" icon={<Info className="h-4 w-4" />}>
        {soil ? (
          isHindi ? (
            <>मिट्टी प्रोफ़ाइल: <strong>pH {soil.pH}</strong>{soil.texture ? `, गठन ${soil.texture}` : ''} — स्रोत:{' '}
            {soil.source === 'demo' ? t.common.sourceDemo : soil.source === 'soilgrids' ? t.common.sourceSoilGrids : t.common.sourceManual}</>
          ) : (
            <>Soil profile: <strong>pH {soil.pH}</strong>{soil.texture ? `, ${soil.texture}` : ''} — Source:{' '}
            {soil.source === 'demo' ? t.common.sourceDemo : soil.source === 'soilgrids' ? t.common.sourceSoilGrids : t.common.sourceManual}</>
          )
        ) : (
          isHindi
            ? 'कोई मिट्टी प्रोफ़ाइल सहेजी नहीं गई — डिफ़ॉल्ट pH 7.0 का उपयोग किया जाएगा। सटीक परिणामों के लिए मिट्टी जांच करें।'
            : 'No soil profile saved — default pH 7.0 will be used. Run soil analysis for accurate results.'
        )}
        {' '}
        <a href="/soil-analysis" className="underline font-medium">{isHindi ? 'मिट्टी जांचें' : 'Analyze soil'}</a>
      </Alert>

      {/* Form */}
      <Card>
        <CardHeader
          icon={<Calendar className="h-5 w-5" />}
          title={isHindi ? 'फसल की शर्तें' : 'Growing Conditions'}
          subtitle={isHindi ? 'मौसम, सिंचाई और पसंदीदा श्रेणी चुनें।' : 'Select season, irrigation and preferred category.'}
        />
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <Select label={t.cropRec.season} value={season} onChange={(e) => setSeason(e.target.value)} options={seasonOptions} />
            <Select label={t.cropRec.irrigation} value={irrigation} onChange={(e) => setIrrigation(e.target.value)} options={irrigationOptions} />
            <Select label={t.cropRec.category} value={category} onChange={(e) => setCategory(e.target.value)} options={categoryOptions} />
          </div>
          <Button onClick={handleGenerate} isLoading={loading} size="lg" icon={<Sparkles className="h-4 w-4" />}>
            {t.cropRec.getRecs}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="error" icon={<AlertTriangle className="h-5 w-5" />}>
          {error}
        </Alert>
      )}

      {loading && (
        <Card className="p-8">
          <LoadingSpinner label={isHindi ? 'कृषि नियम लागू किए जा रहे हैं...' : 'Applying agronomic rules...'} />
        </Card>
      )}

      {/* Results */}
      {results && !loading && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-surface-800">
              {isHindi ? `शीर्ष ${results.length} अनुशंसित फसलें` : `Top ${results.length} recommended crops`}
            </h2>
            <StatusBadge
              label={aiEnhanced ? (isHindi ? 'एआई वर्धित' : 'AI enhanced') : isHindi ? 'नियम-आधारित' : 'Rules-based'}
              variant={aiEnhanced ? 'success' : 'neutral'}
            />
          </div>

          <div className="grid gap-4">
            {results.map((crop, idx) => {
              const name = isHindi ? crop.name.hi : crop.name.en;
              return (
                <Card key={crop.id} hoverable>
                  <CardContent className="space-y-4">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative p-3 bg-primary-50 rounded-2xl text-primary-700">
                          <Sprout className="h-6 w-6" aria-hidden="true" />
                          <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-primary-700 text-white text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-lg text-surface-900">{name}</h3>
                          <p className="text-xs text-surface-400">{crop.season}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-surface-400 mb-0.5">{t.cropRec.suitability}</p>
                        <p className={`font-display text-3xl font-bold ${scoreColor(crop.suitabilityScore)}`}>
                          {crop.suitabilityScore}
                          <span className="text-sm text-surface-300 font-medium">/100</span>
                        </p>
                      </div>
                    </div>

                    {/* Score bar */}
                    <div className="h-2 bg-surface-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={crop.suitabilityScore} aria-valuemin={0} aria-valuemax={100} aria-label={`${name} suitability`}>
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-700"
                        style={{ width: `${crop.suitabilityScore}%` }}
                      />
                    </div>

                    <p className="text-sm text-surface-600">{isHindi ? crop.suitabilityExplanation.hi : crop.suitabilityExplanation.en}</p>

                    {/* Detail grid */}
                    <div className="grid sm:grid-cols-2 gap-3 pt-1">
                      <DetailRow icon={<Layers className="h-4 w-4" />} label={t.cropRec.idealSoil} value={isHindi ? crop.idealSoil.hi : crop.idealSoil.en} />
                      <DetailRow icon={<Droplets className="h-4 w-4" />} label={t.cropRec.waterReq} value={isHindi ? crop.waterRequirements.hi : crop.waterRequirements.en} />
                      <DetailRow icon={<Sparkles className="h-4 w-4" />} label={t.cropRec.nutrients} value={isHindi ? crop.nutrientConsiderations.hi : crop.nutrientConsiderations.en} />
                      <DetailRow icon={<AlertTriangle className="h-4 w-4" />} label={t.cropRec.risks} value={isHindi ? crop.risksAndLimitations.hi : crop.risksAndLimitations.en} tone="warning" />
                      <DetailRow icon={<CheckCircle2 className="h-4 w-4" />} label={t.cropRec.whyRec} value={isHindi ? crop.whyRecommended.hi : crop.whyRecommended.en} tone="success" />
                      <DetailRow icon={<Sprout className="h-4 w-4" />} label={t.cropRec.yieldEst} value={isHindi ? crop.expectedYieldEstimate.hi : crop.expectedYieldEstimate.en} />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Alert variant="warning" icon={<Info className="h-4 w-4" />}>
            {isHindi
              ? 'उपज सीमाएं क्षेत्रीय अनुमान हैं, गारंटी नहीं। रोपाई से पहले स्थानीय कृषि विज्ञान केंद्र (KVK) से परामर्श करें।'
              : 'Yield ranges are regional estimates, not guarantees. Consult your local Krishi Vigyan Kendra (KVK) before planting.'}
          </Alert>
        </>
      )}

      {!results && !loading && !error && (
        <Card>
          <EmptyState
            icon={<Sprout className="h-8 w-8" />}
            title={isHindi ? 'अनुशंसाएँ उत्पन्न करें' : 'Generate recommendations'}
            description={
              isHindi
                ? 'मौसम और सिंचाई चुनें, फिर अपनी शीर्ष 5 उपयुक्त फसलें देखने के लिए जेनरेट दबाएं।'
                : 'Select season and irrigation, then press Generate to see your top 5 suitable crops.'
            }
          />
        </Card>
      )}
    </div>
  );
};

const DetailRow: React.FC<{ icon: React.ReactNode; label: string; value: string; tone?: 'default' | 'warning' | 'success' }> = ({
  icon,
  label,
  value,
  tone = 'default',
}) => {
  const tones = {
    default: 'bg-surface-50 border-surface-100',
    warning: 'bg-amber-50/50 border-amber-100',
    success: 'bg-primary-50/50 border-primary-100',
  };
  return (
    <div className={`rounded-xl border p-3.5 ${tones[tone]}`}>
      <div className="flex items-center gap-2 text-xs font-medium text-surface-500 mb-1">
        <span className="text-primary-600">{icon}</span>
        {label}
      </div>
      <p className="text-sm text-surface-700 leading-relaxed">{value}</p>
    </div>
  );
};

export { CropRecommendationPage };