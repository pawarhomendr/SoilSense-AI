import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from '@/context/LanguageContext';
import { AppLayout } from '@/components/Layout/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SoilAnalysisPage } from '@/pages/SoilAnalysisPage';
import { CropRecommendationPage } from '@/pages/CropRecommendationPage';
import { FertilizerAdvisorPage } from '@/pages/FertilizerAdvisorPage';
import { LeafDiseasePage } from '@/pages/LeafDiseasePage';
import { SoilImagePage } from '@/pages/SoilImagePage';
import { AboutPage } from '@/pages/AboutPage';

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/soil-analysis" element={<SoilAnalysisPage />} />
            <Route path="/crop-recommendations" element={<CropRecommendationPage />} />
            <Route path="/fertilizer" element={<FertilizerAdvisorPage />} />
            <Route path="/leaf-disease" element={<LeafDiseasePage />} />
            <Route path="/soil-image" element={<SoilImagePage />} />
            <Route path="/about" element={<AboutPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;