// @LOGIC-DEV: This is the ROOT orchestrator. All shared application state lives here.
// @LOGIC-DEV: Install axios → `npm install axios`
// @LOGIC-DEV: Create a dedicated API client file at 'src/services/api.js':
//   import axios from 'axios';
//   const api = axios.create({ baseURL: 'http://localhost:8000' });
//   export default api;

import { useState } from "react";
// @LOGIC-DEV: Also import useEffect for data polling: `import { useState, useEffect } from "react";`
// @LOGIC-DEV: Import your API client: `import api from './services/api';`

import Sidebar from "./components/Sidebar";
import AlertModal from "./components/AlertModal";

// Pages
import Dashboard from "./pages/Dashboard";
import AlertsPage from "./pages/AlertsPage";
import IngestionPage from "./pages/IngestionPage";
import LiveMonitorPage from "./pages/LiveMonitorPage";
import GeoTrackerPage from "./pages/GeoTrackerPage";
import AnalyticsPage from "./pages/AnalyticsPage";

const PAGE_MAP = {
    dashboard: Dashboard,
    alerts: AlertsPage,
    ingestion: IngestionPage,
    live: LiveMonitorPage,
    geolocation: GeoTrackerPage,
    analytics: AnalyticsPage,
};

function App() {
    // ── Navigation state ──────────────────────────────────────────
    const [activeMenu, setActiveMenu] = useState("dashboard");
    const [showModal, setShowModal] = useState(false);

    // ── @LOGIC-DEV: GLOBAL SHARED STATE — declare these ───────────
    // @LOGIC-DEV: Transaction feed (used by Dashboard + LiveMonitorPage)
    //   const [txFeed, setTxFeed] = useState([]);
    //   Each item shape: { id: string, amount: string, loc: string, status: 'SAFE'|'THREAT', score: string, ms: string }

    // @LOGIC-DEV: Alerts list (used by AlertsPage + Sidebar badge + AlertModal)
    //   const [alerts, setAlerts] = useState([]);
    //   Each item shape: { id: string, card: string, amount: string, loc: string, score: number, severity: 'CRITICAL'|'HIGH'|'MEDIUM'|'LOW', time: string }

    // @LOGIC-DEV: Dashboard summary stats (used by Dashboard HUD cards)
    //   const [stats, setStats] = useState({});
    //   Shape: { total: string, threats: number, safe: string, locations: number }

    // @LOGIC-DEV: Dashboard delta indicators (% change vs previous period)
    //   const [deltas, setDeltas] = useState({});
    //   Shape: { total: {value: string, dir: 'up'|'down'}, threats: {...}, safe: {...}, locations: {...} }

    // @LOGIC-DEV: Upload (ingestion) state
    //   const [isUploading, setIsUploading] = useState(false);
    //   const [uploadHistory, setUploadHistory] = useState([]);
    //   const [ingestionStats, setIngestionStats] = useState({});

    // @LOGIC-DEV: Analytics data
    //   const [kpis, setKpis] = useState({});
    //   const [monthly, setMonthly] = useState([]);

    // @LOGIC-DEV: Geo tracker data
    //   const [geoLocations, setGeoLocations] = useState([]);
    //   const [geoSummary, setGeoSummary] = useState({});

    // @LOGIC-DEV: Live stream stats
    //   const [streamStats, setStreamStats] = useState({});

    // @LOGIC-DEV: Alert modal data (the specific alert being viewed)
    //   const [modalAlert, setModalAlert] = useState(null);
    //   threatCount = modalAlert?.score ? 1 : alerts.filter(a => a.severity === 'CRITICAL').length

    // ── @LOGIC-DEV: API POLLING — add this useEffect ──────────────
    // @LOGIC-DEV: Poll the live TX feed every 5 seconds from the WebSocket or REST endpoint.
    //   useEffect(() => {
    //     const interval = setInterval(async () => {
    //       try {
    //         // TODO: Replace with actual live feed endpoint when backend exposes it
    //         // Candidate: GET /api/v1/predict/live or WebSocket ws://localhost:8000/ws/feed
    //         const res = await api.get('/api/v1/predict/live');
    //         setTxFeed(res.data);
    //       } catch (err) {
    //         console.error('Feed polling error:', err);
    //       }
    //     }, 5000);
    //     return () => clearInterval(interval);
    //   }, []);

    // @LOGIC-DEV: On mount, fetch summary stats
    //   useEffect(() => {
    //     async function loadDashboard() {
    //       const [statsRes, alertsRes] = await Promise.all([
    //         api.get('/api/v1/stats/summary'),   // TODO: backend to implement
    //         api.get('/api/v1/alerts'),           // TODO: backend to implement
    //       ]);
    //       setStats(statsRes.data);
    //       setAlerts(alertsRes.data);
    //     }
    //     loadDashboard();
    //   }, []);

    // ── @LOGIC-DEV: FILE UPLOAD HANDLER ──────────────────────────
    // @LOGIC-DEV: Replace the empty onFileDrop with this:
    //   async function handleFileDrop(files) {
    //     const file = files[0];
    //     if (!file) return;
    //     setIsUploading(true);
    //     try {
    //       const formData = new FormData();
    //       formData.append('file', file);
    //       // POST /api/v1/predict/batch — sends CSV, returns list[TransactionResponse]
    //       const res = await api.post('/api/v1/predict/batch', formData, {
    //         headers: { 'Content-Type': 'multipart/form-data' },
    //       });
    //       // res.data shape: Array of { transaction_id, is_fraud, fraud_score, risk_level, velocity_flags }
    //       // Add to upload history, update stats
    //       setUploadHistory(prev => [{ name: file.name, rows: res.data.length, status: 'PROCESSED', time: 'just now', threats: res.data.filter(t => t.is_fraud).length }, ...prev]);
    //     } catch (err) {
    //       console.error('Upload failed:', err);
    //     } finally {
    //       setIsUploading(false);
    //     }
    //   }

    const PageComponent = PAGE_MAP[activeMenu] ?? Dashboard;

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0B1437]">
            {/* Sidebar — always visible */}
            {/*
              @LOGIC-DEV: When alerts state exists, pass:
                alertCount={alerts.filter(a => !a.resolved).length}
              When systemStatus is polled from GET /health, pass:
                systemStatus={{ label: 'ALL SYSTEMS NOMINAL', latency: `${data.latency_ms}ms` }}
            */}
            <Sidebar
                activeMenu={activeMenu}
                onMenuChange={(key) => setActiveMenu(key)}
            />

            {/* Scrollable page content */}
            <div className="flex-1 overflow-y-auto">
                {/*
                  @LOGIC-DEV: Pass the appropriate state slice to each page via props.
                    Dashboard       → stats, deltas, txFeed, threatCount, isUploading, onFileDrop
                    AlertsPage      → alerts, onBlock, onView
                    IngestionPage   → isUploading, onFileDrop, uploadHistory, ingestionStats
                    LiveMonitorPage → txFeed, streamStats
                    GeoTrackerPage  → geoLocations, geoSummary
                    AnalyticsPage   → kpis, monthly
                */}
                <PageComponent
                    onOpenAlert={() => setShowModal(true)}
                />
            </div>

            {/* Global Alert Modal overlay */}
            {showModal && (
                /*
                  @LOGIC-DEV:
                    threatCount  → alerts.filter(a => a.severity === 'CRITICAL').length
                    warnings     → Object.values(modalAlert?.velocity_flags ?? {})
                    onBlockClick → POST /api/v1/alerts/{id}/block, then setAlerts + setShowModal(false)
                */
                <AlertModal
                    onBlockClick={() => setShowModal(false)}
                    onDismiss={() => setShowModal(false)}
                />
            )}
        </div>
    );
}

export default App;
