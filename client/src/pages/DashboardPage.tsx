import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Droplets,
  Layers,
  Leaf,
  Sprout,
  FlaskConical,
  Camera,
  ArrowRight,
  Wheat,
  History,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { loadSoilProfile, loadRecentAnalyses } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LocationMap } from '@/components/LocationMap';

const DashboardPage: React.FC = () => {
  const { t, language } = useLanguage();
  const isHindi = language === 'hi';

  const soil = loadSoilProfile();
  const recent = loadRecentAnalyses();

  const quickActions = [
    {
      icon: <MapPin className="h-5 w-5" />,
      label: isHindi ? 'मिट्टी जांच' : 'Check Soil',
      desc: isHindi ? 'GPS या मैनुअल प्रविष्टि' : 'GPS or manual entry',
      path: '/soil-analysis',
      color: 'bg-sky-50 text-sky-700',
    },
    {
      icon: <Sprout className="h-5 w-5" />,
      label: isHindi ? 'फसल सुझाव' : 'Crop Advice',
      desc: isHindi ? 'शीर्ष 5 उपयुक्त फसलें' : 'Top 5 suitable crops',
      path: '/crop-recommendations',
      color: 'bg-primary-50 text-primary-700',
    },
    {
      icon: <FlaskConical className="h-5 w-5" />,
      label: isHindi ? 'उर्वरक सलाह' : 'Fertilizer',
      desc: isHindi ? 'पोषक प्रबंधन' : 'Nutrient guidance',
      path: '/fertilizer',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      icon: <Camera className="h-5 w-5" />,
      label: isHindi ? 'पत्ती जांच' : 'Leaf Check',
      desc: isHindi ? 'रोग पहचान' : 'Disease detection',
      path: '/leaf-disease',
      color: 'bg-rose-50 text-rose-700',
    },
  ];

  const phValue = soil?.pH as number | undefined;
  const phStatus = phValue === undefined ? null : phValue < 5.5 ? 'acidic' : phValue > 8.5 ? 'alkaline' : 'healthy';

  const stats = [
    {
      icon: <Droplets className="h-5 w-5" />,
      label: t.dashboard.phLevel,
      value: phValue !== undefined ? phValue.toFixed(1) : '—',
      sub: phStatus === 'acidic' ? (isHindi ? 'अम्लीय' : 'Acidic') : phStatus === 'alkaline' ? (isHindi ? 'क्षारीय' : 'Alkaline') : phStatus === 'healthy' ? (isHindi ? 'संतुलित' : 'Balanced') : isHindi ? 'कोई डेटा नहीं' : 'No data yet',
      color: phStatus === 'healthy' ? 'text-primary-600' : phStatus ? 'text-amber-600' : 'text-surface-400',
    },
    {
      icon: <Layers className="h-5 w-5" />,
      label: t.dashboard.texture,
      value: (soil?.texture as string) || '—',
      sub: soil ? (isHindi ? 'मिट्टी वर्गीकरण' : 'Soil class') : isHindi ? 'कोई डेटा नहीं' : 'No data yet',
      color: 'text-primary-600',
    },
    {
      icon: <Leaf className="h-5 w-5" />,
      label: t.dashboard.organicCarbon,
      value: soil?.organicCarbon !== undefined ? `${soil.organicCarbon}` : '—',
      sub: soil?.organicCarbon !== undefined ? 'g/kg' : isHindi ? 'कोई डेटा नहीं' : 'No data yet',
      color: 'text-primary-600',
    },
    {
      icon: <Wheat className="h-5 w-5" />,
      label: t.dashboard.nitrogen,
      value: soil?.nitrogen !== undefined ? `${soil.nitrogen}` : '—',
      sub: soil?.nitrogen !== undefined ? 'g/kg' : isHindi ? 'कोई डेटा नहीं' : 'No data yet',
      color: 'text-primary-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="bg-gradient-to-r from-primary-800 to-primary-600 rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mb-1.5">{t.dashboard.welcome}</h1>
            <p className="text-primary-100 text-sm">
              {isHindi
                ? 'अपने खेत की मिट्टी समझें और सूचित फैसले लें।'
                : 'Understand your field soil and make informed decisions.'}
            </p>
          </div>
          <Link
            to="/soil-analysis"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-primary-800 font-semibold text-sm hover:bg-primary-50 transition-colors w-fit"
          >
            {t.dashboard.viewSoil}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Quick actions */}
      <section aria-label={t.dashboard.quickActions}>
        <h2 className="font-display font-semibold text-lg text-surface-800 mb-3">{t.dashboard.quickActions}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((a) => (
            <Link
              key={a.path}
              to={a.path}
              className="group bg-white rounded-2xl border border-surface-100 shadow-card p-4 hover:shadow-elevated hover:-translate-y-0.5 transition-all"
            >
              <div className={`p-2.5 rounded-xl w-fit mb-3 ${a.color}`}>{a.icon}</div>
              <p className="font-semibold text-sm text-surface-800">{a.label}</p>
              <p className="text-xs text-surface-400 mt-0.5">{a.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Soil health overview */}
      <section aria-label={t.dashboard.soilHealthCard}>
        <h2 className="font-display font-semibold text-lg text-surface-800 mb-3">{t.dashboard.soilHealthCard}</h2>
        {soil ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((s) => (
              <Card key={s.label} className="p-4">
                <div className="flex items-center gap-2 text-surface-500 mb-2">
                  <span className="text-primary-600">{s.icon}</span>
                  <span className="text-xs font-medium">{s.label}</span>
                </div>
                <p className={`font-display text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-surface-400 mt-0.5">{s.sub}</p>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState
              icon={<MapPin className="h-8 w-8" />}
              title={isHindi ? 'अभी कोई मिट्टी डेटा नहीं' : 'No soil data yet'}
              description={
                isHindi
                  ? 'GPS के माध्यम से मिट्टी गुण प्राप्त करें या प्रयोगशाला परिणाम दर्ज करें।'
                  : 'Fetch soil properties via GPS or enter laboratory results manually.'
              }
              action={
                <Link
                  to="/soil-analysis"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800"
                >
                  {t.dashboard.viewSoil}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </Card>
        )}
      </section>

      {/* Location map */}
      {soil?.lat && soil?.lon && (
        <section aria-label={t.dashboard.locationLabel}>
          <h2 className="font-display font-semibold text-lg text-surface-800 mb-3">{t.dashboard.locationLabel}</h2>
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-surface-600">
                <MapPin className="h-4 w-4 text-primary-600" aria-hidden="true" />
                {(soil.locationName as string) || `${soil.lat}, ${soil.lon}`}
              </div>
              <StatusBadge
                label={
                  soil.source === 'demo'
                    ? t.common.sourceDemo
                    : soil.source === 'soilgrids'
                    ? t.common.sourceSoilGrids
                    : t.common.sourceManual
                }
                variant={soil.source === 'demo' ? 'demo' : soil.source === 'soilgrids' ? 'info' : 'neutral'}
              />
            </div>
            <LocationMap lat={soil.lat as number} lon={soil.lon as number} />
          </Card>
        </section>
      )}

      {/* Recent analyses */}
      <section aria-label={t.dashboard.recentAnalyses}>
        <h2 className="font-display font-semibold text-lg text-surface-800 mb-3">{t.dashboard.recentAnalyses}</h2>
        <Card>
          {recent.length > 0 ? (
            <ul className="divide-y divide-surface-100">
              {recent.slice(0, 5).map((r, i) => (
                <li key={i} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-surface-50 rounded-lg text-primary-600">
                      {r.type === 'crop' ? <Sprout className="h-4 w-4" /> : r.type === 'fertilizer' ? <FlaskConical className="h-4 w-4" /> : r.type === 'leaf' ? <Camera className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-surface-800">{(r.title as string) || 'Analysis'}</p>
                      <p className="text-xs text-surface-400">{new Date(r.at as string).toLocaleString()}</p>
                    </div>
                  </div>
                  {r.demo ? <StatusBadge label={t.common.demoMode} variant="demo" /> : null}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<History className="h-8 w-8" />}
              title={isHindi ? 'कोई हालिया विश्लेषण नहीं' : 'No recent analyses'}
              description={
                isHindi
                  ? 'जैसे ही आप मिट्टी जांच, फसल सुझाव या रोग पहचान का उपयोग करेंगे, वे यहां दिखेंगे।'
                  : 'As you use soil analysis, crop advice or disease detection, they will appear here.'
              }
            />
          )}
        </Card>
      </section>
    </div>
  );
};

export { DashboardPage };
