import React, { useRef, useState } from 'react';
import { Camera, Upload, XCircle, Palette, Layers, Leaf, Mountain, Info } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { requestSoilImageAnalysis, saveRecentAnalysis, ApiError } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface SoilImageResult {
  apparentColor: { en: string; hi: string };
  visibleTextureClues: { en: string; hi: string };
  organicMatterIndicators: { en: string; hi: string };
  visibleDebrisOrStones: { en: string; hi: string };
  isSoilImage: boolean;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_SIZE = 5 * 1024 * 1024;

const SoilImagePage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';
  const fileRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<{ base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SoilImageResult | null>(null);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setError(null);
    setResult(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(isHindi ? 'केवल JPG, JPEG, PNG फाइलें समर्थित हैं।' : 'Only JPG, JPEG and PNG files are supported.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(isHindi ? 'फाइल 5MB से बड़ी है।' : 'File exceeds 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      setImageData({ base64: dataUrl.split(',')[1], mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageData) return;
    setLoading(true);
    setError(null);
    try {
      const res = await requestSoilImageAnalysis(imageData.base64, imageData.mimeType);
      setResult(res.analysis);
      setDisclaimer(isHindi ? res.disclaimer.hi : res.disclaimer.en);
      saveRecentAnalysis({ type: 'soil-image', title: isHindi ? 'मिट्टी दृश्य जांच' : 'Soil visual check' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : isHindi ? 'विश्लेषण विफल।' : 'Analysis failed.');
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.soilImage.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.soilImage.subtitle}</p>
      </div>

      <Alert variant="warning" icon={<Info className="h-4 w-4" />}>
        {isHindi ? t.soilImage.disclaimer : t.soilImage.disclaimer}
      </Alert>

      <Card>
        <CardHeader icon={<Camera className="h-5 w-5" />} title={isHindi ? 'मिट्टी की छवि अपलोड करें' : 'Upload Soil Image'} />
        <CardContent className="space-y-4">
          {preview ? (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-surface-200 bg-surface-50 flex justify-center">
                <img src={preview} alt={isHindi ? 'मिट्टी पूर्वावलोकन' : 'Soil preview'} className="max-h-80 object-contain" />
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-surface-600 hover:text-red-600 shadow-card"
                  aria-label={isHindi ? 'छवि हटाएं' : 'Remove image'}
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
              <Button onClick={handleAnalyze} isLoading={loading} disabled={!imageData}>
                {t.soilImage.analyzeBtn}
              </Button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-surface-200 rounded-2xl py-12 px-6 text-center hover:border-primary-400 hover:bg-primary-50/30 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={t.soilImage.uploadPrompt}
            >
              <Upload className="h-10 w-10 text-primary-500 mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-surface-700">{t.soilImage.uploadPrompt}</p>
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
        <Alert variant="error" icon={<Info className="h-5 w-5" />}>
          {error}
        </Alert>
      )}

      {loading && (
        <Card className="p-8">
          <LoadingSpinner label={isHindi ? 'मिट्टी की जांच की जा रही है...' : 'Inspecting soil sample...'} />
        </Card>
      )}

      {result && !loading && (
        <Card>
          <CardHeader icon={<Mountain className="h-5 w-5" />} title={isHindi ? 'दृश्य अवलोकन' : 'Visual Observations'} />
          <CardContent className="space-y-4">
            {!result.isSoilImage ? (
              <Alert variant="warning">
                {isHindi
                  ? 'यह छवि मिट्टी का नमूना नहीं प्रतीत होती। कृपया मिट्टी की स्पष्ट तस्वीर अपलोड करें।'
                  : 'This image does not appear to be a soil sample. Please upload a clear photo of soil.'}
              </Alert>
            ) : (
              <>
                <Observation icon={<Palette className="h-4 w-4" />} label={t.soilImage.color} value={isHindi ? result.apparentColor.hi : result.apparentColor.en} />
                <Observation icon={<Layers className="h-4 w-4" />} label={t.soilImage.textureClues} value={isHindi ? result.visibleTextureClues.hi : result.visibleTextureClues.en} />
                <Observation icon={<Leaf className="h-4 w-4" />} label={t.soilImage.organicMatter} value={isHindi ? result.organicMatterIndicators.hi : result.organicMatterIndicators.en} />
                <Observation icon={<Mountain className="h-4 w-4" />} label={t.soilImage.debris} value={isHindi ? result.visibleDebrisOrStones.hi : result.visibleDebrisOrStones.en} />
              </>
            )}
            {disclaimer && (
              <Alert variant="warning" icon={<Info className="h-4 w-4" />}>
                {disclaimer}
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const Observation: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="rounded-xl border border-surface-100 bg-surface-50 p-3.5">
    <div className="flex items-center gap-2 text-xs font-medium text-surface-500 mb-1">
      <span className="text-primary-600">{icon}</span>
      {label}
    </div>
    <p className="text-sm text-surface-700 leading-relaxed">{value}</p>
  </div>
);

export { SoilImagePage };