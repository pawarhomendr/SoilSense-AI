import React from 'react';
import { Sprout } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-surface-900 text-surface-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary-700 rounded-lg">
              <Sprout className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display font-semibold text-white text-sm">{t.appName}</p>
              <p className="text-xs text-surface-400">{t.tagline}</p>
            </div>
          </div>
          <div className="text-center md:text-right text-xs text-surface-400 space-y-1">
            <p>
              Soil data:{' '}
              <a
                href="https://www.isric.org/explore/soilgrids"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 underline decoration-dotted"
              >
                ISRIC SoilGrids
              </a>{' '}
              · Maps: ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 underline decoration-dotted"
              >
                OpenStreetMap
              </a>{' '}
              contributors
            </p>
            <p>Preliminary guidance only — always consult local agricultural experts and laboratory soil testing.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};