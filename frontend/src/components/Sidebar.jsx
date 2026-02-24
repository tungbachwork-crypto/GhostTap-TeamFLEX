import {
    LayoutDashboard,
    AlertTriangle,
    UploadCloud,
    Map,
    LineChart,
    Settings,
    ShieldCheck,
    Activity,
} from "lucide-react";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// COMPONENT: Sidebar
// PURPOSE:   Main navigation. Also displays live system health and alert count.
//
// REQUIRED STATE (declare in App.jsx):
//   const [alerts, setAlerts]           = useState([]);
//   const [systemStatus, setSystemStatus] = useState({});
//
// API CALL — poll system health every 30 seconds:
//   useEffect(() => {
//     async function pollHealth() {
//       try {
//         const res = await api.get('/health');
//         // TODO: extend /health to return latency_ms
//         setSystemStatus({ label: 'ALL SYSTEMS NOMINAL', latency: `${res.data.latency_ms ?? '—'}ms` });
//       } catch {
//         setSystemStatus({ label: 'ENGINE OFFLINE', latency: '—' });
//       }
//     }
//     pollHealth();
//     const id = setInterval(pollHealth, 30000);
//     return () => clearInterval(id);
//   }, []);
//
// PROPS CONTRACT:
//   activeMenu   {string}      — Key of the active nav item. Drives highlight logic.
//   onMenuChange {function}    — Called with (menuKey: string). Updates App state.
//   alertCount   {number|null} — Integer badge on "Threat Alerts" nav item.
//                                Source: alerts.filter(a => !a.resolved).length
//                                Pass null to hide the badge entirely.
//   systemStatus {object}      — Shape: { label: string, latency: string }
//                                Source: GET /health (extended to return latency_ms).
// ─────────────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "alerts", label: "Threat Alerts", icon: AlertTriangle },
    { key: "ingestion", label: "Data Ingestion", icon: UploadCloud },
    { key: "live", label: "Live Monitor", icon: Activity },
    { key: "geolocation", label: "Geo Tracker", icon: Map },
    { key: "analytics", label: "Analytics", icon: LineChart },
];

const BOTTOM_ITEMS = [
    { key: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
    activeMenu = "dashboard",
    onMenuChange = () => { },
    // @LOGIC-DEV: 'alertCount' is an Integer (or null to hide the badge entirely).
    //   Derive from alerts state: alerts.filter(a => !a.resolved).length
    //   Pass null before the initial API response to avoid a stale "0" badge.
    alertCount = null,
    // @LOGIC-DEV: 'systemStatus' is an object: { label: string, latency: string }
    //   Populate from GET /health (extend the endpoint to also return latency_ms).
    //   Fallback defaults are handled by the ?? operator inside the JSX below.
    systemStatus = {},
}) {
    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-blue-500/20 bg-[#0B1437] shadow-[4px_0_30px_rgba(0,0,0,0.4)]">

            {/* ── Logo / Brand ── */}
            <div className="flex items-center gap-3 border-b border-blue-500/20 px-5 py-5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 shadow-[0_0_12px_rgba(59,130,246,0.3)]">
                    <ShieldCheck size={20} className="text-blue-400" />
                    {/*
                      @LOGIC-DEV: This green dot indicates the engine is online.
                      Conditionally hide it when systemStatus.label === 'ENGINE OFFLINE':
                        {systemStatus.label !== 'ENGINE OFFLINE' && <span className="absolute ..." />}
                    */}
                    <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)] animate-pulse" />
                </div>
                <div className="flex flex-col leading-tight">
                    <span className="font-mono text-sm font-black tracking-[0.2em] text-white uppercase">
                        GhostTap
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.3em] text-blue-400/60 uppercase">
                        Fraud Engine
                    </span>
                </div>
            </div>

            {/* ── Section label ── */}
            <p className="px-5 pt-5 pb-2 font-mono text-[9px] tracking-[0.3em] text-gray-600 uppercase">
                Navigation
            </p>

            {/* ── Main Nav ── */}
            <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
                {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                    const isActive = activeMenu === key;
                    return (
                        // @LOGIC-DEV: onMenuChange(key) updates App.jsx's activeMenu state,
                        // which controls which PageComponent is rendered in the main area.
                        <button
                            key={key}
                            onClick={() => onMenuChange(key)}
                            className={`group relative w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-200
                                ${isActive
                                    ? "bg-blue-600/15 text-white shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]"
                                    : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
                                }`}
                        >
                            {/* Active left-border glow */}
                            {isActive && (
                                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.9)]" />
                            )}

                            <Icon
                                size={16}
                                className={`shrink-0 transition-colors ${isActive
                                    ? "text-blue-400 drop-shadow-[0_0_6px_rgba(59,130,246,0.7)]"
                                    : "text-gray-600 group-hover:text-gray-400"
                                    }`}
                            />

                            <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                                {label}
                            </span>

                            {/*
                              @LOGIC-DEV: 'alertCount' is an Integer badge (or null → no badge).
                              Source: alerts.filter(a => !a.resolved).length
                              Re-fetch alerts from GET /api/v1/alerts every 30s to keep this live.
                            */}
                            {key === "alerts" && alertCount != null && (
                                <span className="ml-auto flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-500/20 border border-red-500/50 font-mono text-[9px] font-bold text-red-400 shadow-[0_0_6px_rgba(239,68,68,0.4)]">
                                    {alertCount}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* ── Bottom Nav ── */}
            <div className="border-t border-blue-500/20 px-3 py-3 space-y-0.5">
                {BOTTOM_ITEMS.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        onClick={() => onMenuChange(key)}
                        className="group w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-500 transition hover:bg-white/5 hover:text-gray-300"
                    >
                        <Icon size={16} className="shrink-0 text-gray-600 group-hover:text-gray-400" />
                        <span className="font-mono text-xs font-semibold tracking-wider uppercase">{label}</span>
                    </button>
                ))}
            </div>

            {/* ── System status ── */}
            {/*
              @LOGIC-DEV: This section shows GET /health result.
              Extend the /health endpoint in main.py to also return: { status, latency_ms: number }
              Poll every 30s in a useEffect in App.jsx:
                setSystemStatus({ label: 'ALL SYSTEMS NOMINAL', latency: `${data.latency_ms}ms` })
              On error:
                setSystemStatus({ label: 'ENGINE OFFLINE', latency: '—' })
            */}
            <div className="border-t border-blue-500/20 px-5 py-4 flex items-center gap-3">
                <div className="h-7 w-7 rounded-full bg-emerald-400/10 border border-emerald-500/40 flex items-center justify-center">
                    <Activity size={12} className="text-emerald-400" />
                </div>
                <div className="flex flex-col leading-tight">
                    {/*
                      @LOGIC-DEV: systemStatus.label → string.
                      Default: 'ALL SYSTEMS NOMINAL'. Engine down: 'ENGINE OFFLINE'.
                    */}
                    <span className="font-mono text-[10px] font-bold text-emerald-400">
                        {systemStatus.label ?? "ALL SYSTEMS NOMINAL"}
                    </span>
                    {/*
                      @LOGIC-DEV: systemStatus.latency → string e.g. '12ms'.
                      Source: GET /health → latency_ms field (backend to implement).
                    */}
                    <span className="font-mono text-[9px] text-gray-600 tracking-wide">
                        {systemStatus.latency ? `Engine latency: ${systemStatus.latency}` : "—"}
                    </span>
                </div>
            </div>
        </aside>
    );
}
