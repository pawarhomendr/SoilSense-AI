import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  MapPin,
  LineChart,
  FlaskConical,
  Camera,
  ShieldCheck,
  ArrowRight,
  Languages,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const LandingPage: React.FC = () => {
  const { t, language, toggleLanguage } = useLanguage();
  const isHindi = language === 'hi';

  const features = [
    {
      icon: <MapPin className="h-6 w-6" />,
      en: { title: 'GPS Soil Analysis', desc: 'Fetch regional soil properties via ISRIC SoilGrids at your field location.' },
      hi: { title: 'जीपीएस मिट्टी विश्लेषण', desc: 'ISRIC SoilGrids से अपने खेत के स्थान पर मिट्टी के गुण प्राप्त करें।' },
      path: '/soil-analysis',
    },
    {
      icon: <Sprout className="h-6 w-6" />,
      en: { title: 'Crop Recommendations', desc: 'Top-5 suitable crops scored by agronomic rules, explained by AI.' },
      hi: { title: 'फसल सुझाव', desc: 'कृषि नियमों से स्कोर की गई शीर्ष-5 उपयुक्त फसलें, एआई द्वारा स्पष्टीकरण।' },
      path: '/crop-recommendations',
    },
    {
      icon: <FlaskConical className="h-6 w-6" />,
      en: { title: 'Fertilizer Advisor', desc: 'Spot nutrient gaps and get organic-first nutrient management guidance.' },
      hi: { title: 'उर्वरक सलाहकार', desc: 'पोषक तत्वों की कमी पहचानें और जैविक प्रबंधन मार्गदर्शन पाएं।' },
      path: '/fertilizer',
    },
    {
      icon: <Camera className="h-6 w-6" />,
      en: { title: 'Leaf Disease Detection', desc: 'Upload a leaf photo for preliminary disease identification.' },
      hi: { title: 'पत्ती रोग पहचान', desc: 'प्रारंभिक रोग पहचान हेतु पत्ती की फोटो अपलोड करें।' },
      path: '/leaf-disease',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-950 via-primary-900 to-primary-800 text-white">
      {/* Nav */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white/10 rounded-xl backdrop-blur">
            <Sprout className="h-6 w-6 text-primary-300" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-xl">{t.appName}</span>
        </div>
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-medium"
          aria-label="Switch language"
        >
          <Languages className="h-4 w-4" />
          {t.common.languageToggle}
        </button>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 md:pt-20 md:pb-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur text-sm text-primary-200 mb-6">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isHindi ? 'मध्य प्रदेश के किसानों के लिए निःशुल्क प्रारंभिक मार्गदर्शन' : 'Free preliminary guidance for Madhya Pradesh farmers'}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-5">
            {isHindi ? (
              <>सही फसल। <span className="text-primary-300">सही पोषक तत्व।</span> बेहतर फसल।</>
            ) : (
              <>Right Crop. <span className="text-primary-300">Right Nutrients.</span> Better Harvest.</>
            )}
          </h1>
          <p className="text-lg text-primary-100/90 mb-8 max-w-2xl">
            {isHindi
              ? 'बिना महंगे सेंसर के अपनी मिट्टी की जानकारी पाएं, उपयुक्त फसल चुनें, पोषक तत्व प्रबंधन समझें और पत्ती रोगों की प्रारंभिक पहचान करें — सब हिंदी और अंग्रेजी में।'
              : 'Soil insights without expensive sensors, suitable crop selection, nutrient guidance and preliminary leaf disease analysis — all in Hindi and English.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-400 text-primary-950 font-semibold hover:bg-primary-300 transition-colors text-base"
            >
              {isHindi ? 'डैशबोर्ड खोलें' : 'Open Dashboard'}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              to="/soil-analysis"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white font-medium hover:bg-white/20 transition-colors text-base"
            >
              {isHindi ? 'मिट्टी जांच शुरू करें' : 'Start Soil Analysis'}
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => {
            const c = isHindi ? f.hi : f.en;
            return (
              <Link
                key={f.path}
                to={f.path}
                className="group bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-white/20 transition-all"
              >
                <div className="p-2.5 bg-primary-400/15 rounded-xl text-primary-300 w-fit mb-4 group-hover:bg-primary-400/25 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-lg mb-1.5">{c.title}</h3>
                <p className="text-sm text-primary-100/70">{c.desc}</p>
              </Link>
            );
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-primary-100/60">
          <span className="inline-flex items-center gap-2">
            <LineChart className="h-4 w-4" aria-hidden="true" />
            {isHindi ? 'ISRIC SoilGrids डेटा' : 'ISRIC SoilGrids data'}
          </span>
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isHindi ? 'सर्वर-साइड एआई — कुंजी सुरक्षित' : 'Server-side AI — keys stay secure'}
          </span>
          <span className="inline-flex items-center gap-2">
            <Languages className="h-4 w-4" aria-hidden="true" />
            {isHindi ? 'हिंदी और अंग्रेजी' : 'Hindi & English'}
          </span>
        </div>
      </section>

      {/* Disclaimer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-primary-100/50 px-4">
        {isHindi
          ? 'सॉइलसेंस एआई प्रारंभिक मार्गदर्शन प्रदान करता है। यह प्रयोगशाला मिट्टी परीक्षण या कृषि विशेषज्ञ की सलाह का विकल्प नहीं है।'
          : 'SoilSense AI provides preliminary guidance. It is not a substitute for laboratory soil testing or agricultural expert consultation.'}
      </footer>
    </div>
  );
};

export { LandingPage };
