/**
 * Main Application Entry
 * React Router setup with layouts and routes
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import './index.css';

// Placeholder pages (to be implemented)
function MonitorPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Live Monitor</h1>
      <p className="text-text-secondary mb-6">Full-screen transaction monitoring</p>
      <div className="h-[600px] bg-primary-surface rounded-xl border border-white/10 flex items-center justify-center">
        <span className="text-text-muted">Map component will be expanded here</span>
      </div>
    </div>
  );
}

function UploadPage() {
  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Data Upload</h1>
      <p className="text-text-secondary mb-6">Upload CSV files for batch analysis</p>
      <div className="bg-primary-surface rounded-xl border border-white/10 p-6">
        {/* DataIngestion component will go here */}
        <div className="text-center py-12 text-text-muted">
          DataIngestion component placeholder
        </div>
      </div>
    </div>
  );
}

function AlertsPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Alert History</h1>
      <p className="text-text-secondary mb-6">View and manage detected threats</p>
      <div className="bg-primary-surface rounded-xl border border-white/10 p-6">
        <div className="text-center py-12 text-text-muted">
          Alert history table will be displayed here
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Settings</h1>
      <p className="text-text-secondary mb-6">Configure detection parameters</p>
      <div className="space-y-4">
        <div className="bg-primary-surface rounded-xl border border-white/10 p-6">
          <h3 className="text-text-primary font-medium mb-4">Velocity Threshold</h3>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="100"
              max="1000"
              defaultValue="500"
              className="flex-1"
            />
            <span className="text-text-primary font-mono">500 km/h</span>
          </div>
        </div>
        <div className="bg-primary-surface rounded-xl border border-white/10 p-6">
          <h3 className="text-text-primary font-medium mb-4">Alert Notifications</h3>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
            <span className="text-text-secondary">Enable browser notifications</span>
          </label>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="monitor" element={<MonitorPage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
