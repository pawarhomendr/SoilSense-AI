import React from 'react';
import { Database, Cog, ShieldCheck, Info, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';

const AboutPage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">{t.about.title}</h1>
        <p className="text-sm text-surface-500 mt-1 max-w-2xl">{t.about.subtitle}</p>
      </div>

      <Card>
        <CardHeader icon={<Database className="h-5 w-5" />} title={t.about.section1} />
        <CardContent className="space-y-3">
          <p className="text-sm text-surface-700 leading-relaxed">{t.about.content1}</p>
          <ul className="text-sm text-surface-600 space-y-1.5 list-disc pl-5">
            <li>
              <a href="https://www.isric.org/explore/soilgrids" target="_blank" rel="noopener noreferrer" className="text-primary-700 underline inline-flex items-center gap-1">
                ISRIC SoilGrids <ExternalLink className="h-3 w-3" />
              </a>{' '}
              — {isHindi ? 'स्थानिक मिट्टी गुण (पीएच, नाइट्रोजन, सोक, रेत, मिट्टी)' : 'Spatial soil properties (pH, nitrogen, SOC, sand, clay)'}
            </li>
            <li>
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="text-primary-700 underline inline-flex items-center gap-1">
                OpenStreetMap <ExternalLink className="h-3 w-3" />
              </a>{' '}
              — {isHindi ? 'इंटरैक्टिव स्थान मानचित्र' : 'Interactive location maps'}
            </li>
            <li>
              <a href="https://ai.google.dev/gemini-api/docs" target="_blank" rel="noopener noreferrer" className="text-primary-700 underline inline-flex items-center gap-1">
                Google Gemini <ExternalLink className="h-3 w-3" />
              </a>{' '}
              — {isHindi ? 'एआई व्याख्या और दृश्य विश्लेषण (सर्वर-साइड)' : 'AI explanations & vision analysis (server-side)'}
            </li>
            <li>{isHindi ? 'ब्राउज़र जियोलोकेशन एपीआई — जीपीएस निर्देशांक' : 'Browser Geolocation API — GPS coordinates'}</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader icon={<Cog className="h-5 w-5" />} title={t.about.section2} />
        <CardContent className="space-y-3">
          <p className="text-sm text-surface-700 leading-relaxed">{t.about.content2}</p>
          <div className="bg-surface-50 rounded-xl p-4 text-sm text-surface-600 space-y-2">
            <p className="font-semibold text-surface-700">{isHindi ? 'निर्णय प्रक्रिया:' : 'Decision pipeline:'}</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>{isHindi ? 'कठोर फ़िल्टर: मौसम, सिंचाई, पीएच सीमा' : 'Hard filters: season, irrigation, pH window'}</li>
              <li>{isHindi ? 'निर्णायक स्कोरिंग: पीएच अनुकूलता, NPK पर्याप्तता, जल संतुलन' : 'Deterministic scoring: pH optimality, NPK sufficiency, water balance'}</li>
              <li>{isHindi ? 'शीर्ष 5 फसलों का चयन' : 'Top 5 crop selection'}</li>
              <li>{isHindi ? 'जेमिनी एआई किसान-अनुकूल स्पष्टीकरण जोड़ता है' : 'Gemini AI adds farmer-friendly explanations'}</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader icon={<ShieldCheck className="h-5 w-5" />} title={t.about.section3} />
        <CardContent className="space-y-3">
          <p className="text-sm text-surface-700 leading-relaxed">{t.about.content3}</p>
          <Alert variant="warning" icon={<Info className="h-4 w-4" />}>
            {isHindi
              ? 'एआई दृश्य विश्लेषण प्रारंभिक है — इसे निश्चित निदान न मानें। रासायनिक उपचार से पहले स्थानीय कृषि अधिकारी या KVK से पुष्टि करें।'
              : 'AI vision analysis is preliminary — never treat it as a confirmed diagnosis. Confirm with a local agriculture officer or KVK before chemical treatment.'}
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export { AboutPage };