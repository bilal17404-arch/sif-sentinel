import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { SubmitReportPage } from './pages/SubmitReportPage';
import { IncidentHistoryPage } from './pages/IncidentHistoryPage';
import { EscalationChainPage } from './pages/EscalationChainPage';
import { HazardIntelligencePage } from './pages/HazardIntelligencePage';
import { CorrectiveActionsPage } from './pages/CorrectiveActionsPage';
import { AnalyticsTrendsPage } from './pages/AnalyticsTrendsPage';
import { SettingsAboutPage } from './pages/SettingsAboutPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="submit" element={<SubmitReportPage />} />
          <Route path="incidents" element={<IncidentHistoryPage />} />
          <Route path="chains" element={<EscalationChainPage />} />
          <Route path="intelligence" element={<HazardIntelligencePage />} />
          <Route path="actions" element={<CorrectiveActionsPage />} />
          <Route path="analytics" element={<AnalyticsTrendsPage />} />
          <Route path="settings" element={<SettingsAboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
