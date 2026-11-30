/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppErrorBoundary, AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { LandingPageView } from './pages/LandingPageView';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CinematicIntro } from './components/CinematicIntro';
import { FloatingSocialButtons } from './components/FloatingSocialButtons';
import { VirtualAssistantWidget } from './components/VirtualAssistantWidget';

function AppShell() {
  const { siteConfig } = useApp();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isHomeRoute = location.pathname === '/';

  const [showIntro, setShowIntro] = useState<boolean>(true);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowIntro(true);
  };

  return (
    <>
      {isHomeRoute && showIntro && (
        <CinematicIntro
          brokerName={siteConfig.brokerName}
          subtitle={`${siteConfig.roleTitle} · Especialista em MCMV e Consórcio`}
          onComplete={handleIntroComplete}
        />
      )}

      <Routes>
        <Route path="/" element={<HomePage onReplayIntro={handleReplayIntro} />} />
        <Route path="/imoveis" element={<PropertiesPage />} />
        <Route path="/lancamentos" element={<Navigate to="/imoveis?categoria=Lançamento" replace />} />
        <Route path="/imovel/:slug" element={<PropertyDetailPage />} />
        <Route path="/empreendimento/:slug" element={<PropertyDetailPage />} />
        <Route path="/lp/:slug" element={<LandingPageView />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdminRoute && (
        <>
          <VirtualAssistantWidget />
          <FloatingSocialButtons />
        </>
      )}
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </AppErrorBoundary>
  );
}
