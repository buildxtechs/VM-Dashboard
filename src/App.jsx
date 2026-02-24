import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { VulnerabilityProvider } from './context/VulnerabilityContext';
import MainLayout from './components/layout/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import VulnerabilityTable from './pages/VulnerabilityTable';
import MetricsExport from './pages/MetricsExport';
import MailTracker from './pages/MailTracker';
import Settings from './pages/Settings';

function App() {
  return (
    <VulnerabilityProvider>
      <Router>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/vulnerabilities" element={<VulnerabilityTable />} />
            <Route path="/metrics" element={<MetricsExport />} />
            <Route path="/mail-tracker" element={<MailTracker />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </MainLayout>
      </Router>
    </VulnerabilityProvider>
  );
}

export default App;
