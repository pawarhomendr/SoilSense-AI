import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  AlertTriangle,
  XCircle,
  Stethoscope,
  Info,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { requestLeafAnalysis, saveRecentAnalysis, ApiError } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface LeafResult {
  diseaseName: { en: string; hi: string };
  confidence: number;
  visibleSymptoms: { en: string; hi: string }[];
  possibleCauses: { en: string; hi: string }[];
  safeManagementSuggestions: { en: string; hi: string }[];
  urgencyLevel: 'Low' | 'Medium' | 'High';
  uncertaintyNote: { en: string; hi: string };
  isCropLeaf: boolean;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_SIZE = 5 * 1024 * 1024;

const LeafDiseasePage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';
  const fileRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<{ base64: string; mimeType: string } | null>(null);
  const [crop, setCrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LeafResult | null>(null);

  const handleFile = (file: File) => {
    setError(null);
    setResult(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(isHindi ? 'केवल JPG, JPEG, PNG फाइलें समर्थित हैं।' : 'Only JPG, JPEG and PNG files are supported.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(isHindi ? 'फाइल 5MB से बड़ी है। कृपया छोटी छवि चुनें।' : 'File exceeds 5MB. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      setImageData({ base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageData) return;
    setLoading(true);
    setError(null);
    try {
      const res = await requestLeafAnalysis(imageData.base64, imageData.mimeType, crop || undefined);
      setResult(res.analysis);
      saveRecentAnalysis({ type: 'leaf', title: isHindi ? 'पत्ती रोग जांच' : 'Leaf disease analysis' });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : isHindi
          ? 'विश्लेषण विफल। कृपया स्पष्ट छवि के साथ पुनः प्रयास करें।'
          : 'Analysis failed. Please retry with a clearer image.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setImageData(null);
    setResult(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const urgencyVariant = (level: string) => (level === 'High' ? 'danger' : level === 'Medium' ? 'warning' : 'success');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.leafDisease.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.leafDisease.subtitle}</p>
      </div>

      <Alert variant="warning" icon={<Info className="h-4 w-4" />}>
        {isHindi ? t.leafDisease.disclaimer : t.leafDisease.disclaimer}
      </Alert>

      {/* Upload */}
      <Card>
        <CardHeader icon={<Camera className="h-5 w-5" />} title={isHindi ? 'पत्ती की छवि अपलोड करें' : 'Upload Leaf Image'} />
        <CardContent className="space-y-4">
          {preview ? (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-surface-200 bg-surface-50 flex justify-center">
                <img src={preview} alt={isHindi ? 'पत्ती पूर्वावलोकन' : 'Leaf preview'} className="max-h-80 object-contain" />
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-surface-600 hover:text-red-600 shadow-card"
                  aria-label={isHindi ? 'छवि हटाएं' : 'Remove image'}
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label={isHindi ? 'फसल का नाम (वैकल्पिक)' : 'Crop name (optional)'}
                  placeholder={isHindi ? 'जैसे सोयाबीन, टमाटर' : 'e.g. Soybean, Tomato'}
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  maxLength={40}
                />
                <div className="flex items-end gap-2">
                  <Button onClick={handleAnalyze} isLoading={loading} disabled={!imageData} className="flex-1">
                    {t.leafDisease.analyzeBtn}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-surface-200 rounded-2xl py-12 px-6 text-center hover:border-primary-400 hover:bg-primary-50/30 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={t.leafDisease.uploadPrompt}
            >
              <Upload className="h-10 w-10 text-primary-500 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-surface-700">{t.leafDisease.uploadPrompt}</p>
              <p className="text-xs text-surface-400 mt-1">{t.leafDisease.supportedFormats}</p>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="sr-only"
            aria-label={isHindi ? 'फाइल चयन' : 'File selection'}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </CardContent>
      </Card>

      {error && (
        <Alert variant="error" icon={<AlertTriangle className="h-5 w-5" />}>
          {error}
        </Alert>
      )}

      {loading && (
        <Card className="p-8">
          <LoadingSpinner label={isHindi ? 'एआई पत्ती का विश्लेषण कर रहा है...' : 'AI is analyzing the leaf...'} />
        </Card>
      )}

      {/* Results */}
      {result && !loading && (
        <Card>
          <CardHeader
            icon={<Stethoscope className="h-5 w-5" />}
            title={t.leafDisease.diseaseName}
            subtitle={isHindi ? result.diseaseName.hi : result.diseaseName.en}
          />
          <CardContent className="space-y-5">
            {!result.isCropLeaf ? (
              <Alert variant="warning" icon={<AlertTriangle className="h-5 w-5" />} title={isHindi ? 'छवि स्पष्ट नहीं' : 'Image unclear'}>
                {isHindi
                  ? 'यह छवि स्पष्ट रूप से फसल की पत्ती नहीं प्रतीत होती या बहुत अस्पष्ट है। कृपया एक अलग, अच्छी रोशनी वाली पत्ती की तस्वीर अपलोड करें।'
                  : 'This image does not appear to be a clear crop leaf. Please upload another photo of a leaf in good light.'}
              </Alert>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-surface-500">{t.leafDisease.confidence}</span>
                      <span className="text-sm font-display font-bold text-primary-700">{result.confidence}%</span>
                    </div>
                    <div className="h-2 bg-surface-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={result.confidence} aria-valuemin={0} aria-valuemax={100} aria-label={t.leafDisease.confidence}>
                      <div className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full" style={{ width: `${result.confidence}%` }} />
                    </div>
                  </div>
                  <StatusBadge
                    label={`${t.leafDisease.urgency}: ${result.urgencyLevel}`}
                    variant={urgencyVariant(result.urgencyLevel) as 'success' | 'warning' | 'danger'}
                  />
                </div>

                <Section title={t.leafDisease.symptoms} items={result.visibleSymptoms.map((s) => (isHindi ? s.hi : s.en))} numbered color="amber" />
                <Section title={t.leafDisease.causes} items={result.possibleCauses.map((s) => (isHindi ? s.hi : s.en))} numbered color="sky" />
                <Section title={t.leafDisease.management} items={result.safeManagementSuggestions.map((s) => (isHindi ? s.hi : s.en))} numbered color="primary" />

                <Alert variant="info" icon={<Info className="h-4 w-4" />} title={t.leafDisease.uncertaintyNote}>
                  {isHindi ? result.uncertaintyNote.hi : result.uncertaintyNote.en}
                </Alert>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const Section: React.FC<{ title: string; items: string[]; numbered?: boolean; color?: 'amber' | 'sky' | 'primary' }> = ({
  title,
  items,
  numbered = true,
  color = 'primary',
}) => {
  if (!items.length) return null;
  const colors = {
    amber: 'bg-amber-100 text-amber-700',
    sky: 'bg-sky-100 text-sky-700',
    primary: 'bg-primary-100 text-primary-700',
  };
  return (
    <div>
      <h4 className="text-sm font-semibold text-surface-700 mb-2">{title}</h4>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm text-surface-700">
            {numbered && (
              <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-full ${colors[color]} flex items-center justify-center text-xs font-bold`}>
                {i + 1}
              </span>
            )}
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export { LeafDiseasePage };