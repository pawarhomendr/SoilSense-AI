import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sprout, Languages, Menu, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/utils/cn';

export const Header: React.FC = () => {
  const { t, toggleLanguage } = useLanguage();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { path: '/', label: t.nav.dashboard },
    { path: '/soil-analysis', label: t.nav.soilAnalysis },
    { path: '/crop-recommendations', label: t.nav.cropRec },
    { path: '/fertilizer', label: t.nav.fertilizer },
    { path: '/leaf-disease', label: t.nav.leafDisease },
    { path: '/soil-image', label: t.nav.soilImage },
    { path: '/about', label: t.nav.about },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-surface-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setMobileOpen(false)}>
            <div className="p-2 bg-primary-700 rounded-xl text-white group-hover:bg-primary-800 transition-colors">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg text-primary-800 leading-tight">{t.appName}</span>
              <span className="text-[10px] text-surface-400 hidden sm:block leading-tight">{t.tagline}</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive(item.path)
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-surface-600 hover:text-primary-700 hover:bg-surface-50'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-surface-200 text-sm font-medium text-surface-700 hover:border-primary-400 hover:text-primary-700 transition-colors"
              aria-label="Toggle language"
            >
              <Languages className="h-4 w-4" aria-hidden="true" />
              {t.common.languageToggle}
            </button>

            <button
              className="lg:hidden p-2 rounded-lg text-surface-600 hover:bg-surface-100"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-surface-100 bg-white px-4 py-3 space-y-1" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'block px-3 py-2.5 rounded-lg text-sm font-medium',
                isActive(item.path) ? 'bg-primary-50 text-primary-700' : 'text-surface-600 hover:bg-surface-50'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};