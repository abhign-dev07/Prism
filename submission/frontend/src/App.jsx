import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { OverviewPage } from './pages/OverviewPage.jsx';
import { CampaignsPage } from './pages/CampaignsPage.jsx';
import { CampaignDetailsPage } from './pages/CampaignDetailsPage.jsx';
import { CreativesPage } from './pages/CreativesPage.jsx';
import { AdvisorPage } from './pages/AdvisorPage.jsx';
import { OptimizationPage } from './pages/OptimizationPage.jsx';
import { ExperimentsPage } from './pages/ExperimentsPage.jsx';
import { EvaluationPage } from './pages/EvaluationPage.jsx';
import { RequestsPage } from './pages/RequestsPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailsPage />} />
          <Route path="/creatives" element={<CreativesPage />} />
          <Route path="/advisor" element={<AdvisorPage />} />
          <Route path="/optimization" element={<OptimizationPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/evaluation" element={<EvaluationPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

