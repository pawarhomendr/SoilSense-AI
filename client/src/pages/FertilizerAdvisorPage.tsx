import React, { useState } from 'react';
import {
  FlaskConical,
  AlertTriangle,
  Recycle,
  Lightbulb,
  Info,
  Leaf,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { requestFertilizerAdvice, loadSoilProfile, saveRecentAnalysis, ApiError } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

interface Advice {
  soilSummary: { en: string; hi: string };
  deficiencies: { en: string; hi: string }[];
  generalGuidance: { en: string; hi: string };
  organicAlternatives: { en: string; hi: string }[];
  applicationTips: { en: string; hi: string }[];
  disclaimer: { en: string; hi: string };
}

const FertilizerAdvisorPage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';
  const soil = loadSoilProfile();

  const [crop, setCrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<Advice | null>(null);
  const [aiEnhanced, setAiEnhanced] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await requestFertilizerAdvice({
        soil: {
          pH: soil?.pH,
          nitrogen: soil?.nitrogen,
          phosphorus: soil?.phosphorus,
          potassium: soil?.potassium,
          organicCarbon: soil?.organicCarbon,
          texture: soil?.texture,
          source: (soil?.source as string) || 'manual',
        },
        crop: crop || undefined,
        language: isHindi ? 'hi' : 'en',
      });
      setAdvice(res.advice);
      setAiEnhanced(res.aiEnhanced);
      saveRecentAnalysis({
        type: 'fertilizer',
        title: isHindi ? 'उर्वरक सलाह' : 'Fertilizer advice',
        demo: soil?.source === 'demo',
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : isHindi ? 'सलाह उत्पन्न करने में विफल।' : 'Failed to generate advice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.fertilizer.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.fertilizer.subtitle}</p>
      </div>

      {/* Current soil */}
      <Alert variant="info" icon={<Info className="h-4 w-4" />}>
        {soil ? (
          isHindi ? (
            <>मिट्टी प्रोफ़ाइल: <strong>pH {soil.pH}</strong>{soil.nitrogen !== undefined ? `, N ${soil.nitrogen} g/kg` : ''}{soil.phosphorus !== undefined ? `, P ${soil.phosphorus} mg/kg` : ''}{soil.potassium !== undefined ? `, K ${soil.potassium} mg/kg` : ''}</>
          ) : (
            <>Soil profile: <strong>pH {soil.pH}</strong>{soil.nitrogen !== undefined ? `, N ${soil.nitrogen} g/kg` : ''}{soil.phosphorus !== undefined ? `, P ${soil.phosphorus} mg/kg` : ''}{soil.potassium !== undefined ? `, K ${soil.potassium} mg/kg` : ''}</>
          )
        ) : (
          isHindi
            ? 'कोई मिट्टी प्रोफ़ाइल सहेजी नहीं गई। सामान्य मार्गदर्शन मिलेगा। सटीक परिणामों के लिए मिट्टी जांच करें।'
            : 'No soil profile saved. You will receive general guidance. Run soil analysis for precise results.'
        )}
      </Alert>

      <Card>
        <CardHeader
          icon={<FlaskConical className="h-5 w-5" />}
          title={isHindi ? 'विश्लेषण विकल्प' : 'Analysis Options'}
          subtitle={isHindi ? 'वैकल्पिक रूप से लक्षित फसल दर्ज करें।' : 'Optionally specify a target crop.'}
        />
        <CardContent className="space-y-4">
          <Input
            label={isHindi ? 'लक्षित फसल (वैकल्पिक)' : 'Target crop (optional)'}
            placeholder={isHindi ? 'जैसे सोयाबीन, गेहूं, चना' : 'e.g. Soybean, Wheat, Chickpea'}
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            maxLength={40}
          />
          <Button onClick={handleAnalyze} isLoading={loading} size="lg" icon={<Leaf className="h-4 w-4" />}>
            {isHindi ? 'पोषक सलाह प्राप्त करें' : 'Get Nutrient Advice'}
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
          <LoadingSpinner label={isHindi ? 'पोषक तत्वों की जांच की जा रही है...' : 'Screening nutrient levels...'} />
        </Card>
      )}

      {advice && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-surface-800">
              {isHindi ? 'पोषक प्रबंधन रिपोर्ट' : 'Nutrient Management Report'}
            </h2>
            <StatusBadge
              label={aiEnhanced ? (isHindi ? 'एआई वर्धित' : 'AI enhanced') : isHindi ? 'नियम-आधारित' : 'Rules-based'}
              variant={aiEnhanced ? 'success' : 'neutral'}
            />
          </div>

          {/* Soil summary */}
          <Card>
            <CardHeader icon={<FlaskConical className="h-5 w-5" />} title={t.fertilizer.soilSummaryTitle} />
            <CardContent>
              <p className="text-sm text-surface-700 leading-relaxed">{isHindi ? advice.soilSummary.hi : advice.soilSummary.en}</p>
            </CardContent>
          </Card>

          {/* Deficiencies */}
          <Card>
            <CardHeader icon={<AlertTriangle className="h-5 w-5" />} title={t.fertilizer.deficienciesTitle} />
            <CardContent>
              <ul className="space-y-2.5">
                {advice.deficiencies.map((d, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-surface-700">
                    <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{isHindi ? d.hi : d.en}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* General guidance */}
          <Card>
            <CardHeader icon={<Lightbulb className="h-5 w-5" />} title={t.fertilizer.generalGuidanceTitle} />
            <CardContent>
              <p className="text-sm text-surface-700 leading-relaxed">{isHindi ? advice.generalGuidance.hi : advice.generalGuidance.en}</p>
            </CardContent>
          </Card>

          {/* Organic alternatives */}
          <Card>
            <CardHeader icon={<Recycle className="h-5 w-5" />} title={t.fertilizer.organicAlternativesTitle} />
            <CardContent>
              <ul className="space-y-2.5">
                {advice.organicAlternatives.map((o, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-surface-700">
                    <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{isHindi ? o.hi : o.en}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Application tips */}
          <Card>
            <CardHeader icon={<Lightbulb className="h-5 w-5" />} title={t.fertilizer.applicationTipsTitle} />
            <CardContent>
              <ul className="space-y-2.5">
                {advice.applicationTips.map((tip, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-surface-700">
                    <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{isHindi ? tip.hi : tip.en}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Alert variant="warning" icon={<AlertTriangle className="h-5 w-5" />} title={isHindi ? 'महत्वपूर्ण' : 'Important'}>
            {isHindi ? advice.disclaimer.hi : advice.disclaimer.en}
          </Alert>
        </div>
      )}

      {!advice && !loading && !error && (
        <Card>
          <EmptyState
            icon={<FlaskConical className="h-8 w-8" />}
            title={isHindi ? 'पोषक सलाह प्राप्त करें' : 'Get nutrient advice'}
            description={
              isHindi
                ? 'सहेजी गई मिट्टी प्रोफ़ाइल के आधार पर कमी की पहचान, जैविक विकल्प और व्यावहारिक सुझाव पाएं।'
                : 'Identify gaps from your saved soil profile, with organic alternatives and practical tips.'
            }
          />
        </Card>
      )}
    </div>
  );
};

export { FertilizerAdvisorPage };