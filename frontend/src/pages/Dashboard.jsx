import {
    Activity,
    AlertTriangle,
    CheckCircle2,
    MapPin,
    TrendingUp,
    TrendingDown,
    Clock,
    RefreshCw,
} from "lucide-react";

import DataIngestion from "../components/DataIngestion";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// PAGE: Dashboard
// PURPOSE: Main ops view — HUD stat cards, upload zone, live TX feed.
//
// REQUIRED STATE (declare in App.jsx, pass as props):
//   const [stats, setStats]   = useState({});    // summary KPIs
//   const [deltas, setDeltas] = useState({});    // period-over-period changes
//   const [txFeed, setTxFeed] = useState([]);    // live transaction rows
//   const [threatCount, setThreatCount] = useState(null);
//   const [isUploading, setIsUploading] = useState(false);
//
// API CALLS:
//   1. On mount → GET /api/v1/stats/summary  (backend to implement)
//      Response shape: {
//        total: string,       // e.g. "1,284,930"
//        threats: number,     // integer count
//        safe: string,        // e.g. "1,284,923"
//        locations: number    // integer country count
//      }
//   2. Poll every 5s → GET /api/v1/predict/live  (backend to implement, or WebSocket)
//      Response: TransactionResponse[]
//
// PROPS CONTRACT:
//   stats        {object}       — { total, threats, safe, locations } — all strings or numbers
//   deltas       {object}       — { total, threats, safe, locations } — each { value: string, dir: 'up'|'down' }
//   txFeed       {Array}        — [{ id, amount, loc, status: 'SAFE'|'THREAT', score }]
//   threatCount  {number|null}  — Integer. If > 0, shows pulse on the red threats button.
//   isUploading  {boolean}      — Passed to <DataIngestion />
//   onFileDrop   {function}     — Passed to <DataIngestion />. Triggers POST /api/v1/predict/batch
//   onOpenAlert  {function}     — Opens <AlertModal />. Pass: () => setShowModal(true)
//   onRefresh    {function}     — Re-fetches all dashboard data. Pass: loadDashboard function
// ─────────────────────────────────────────────────────────────────────────────

const COLOR_MAP = {
    blue: { border: "border-blue-500/30", text: "text-blue-400", glow: "shadow-[0_0_20px_rgba(59,130,246,0.1)]", bg: "bg-blue-500/10" },
    red: { border: "border-red-500/50", text: "text-red-400", glow: "shadow-[0_0_20px_rgba(239,68,68,0.15)]", bg: "bg-red-500/10" },
    emerald: { border: "border-emerald-500/30", text: "text-emerald-400", glow: "shadow-[0_0_20px_rgba(52,211,153,0.1)]", bg: "bg-emerald-500/10" },
    violet: { border: "border-violet-500/30", text: "text-violet-400", glow: "shadow-[0_0_20px_rgba(167,139,250,0.1)]", bg: "bg-violet-500/10" },
};

function HudCard({ label, value, delta, deltaDir, sub, icon: Icon, color, pulse }) {
    const c = COLOR_MAP[color];
    const DeltaIcon = deltaDir === "up" ? TrendingUp : TrendingDown;
    const hasValue = value != null;
    return (
        <div className={`relative overflow-hidden rounded-2xl border ${c.border} bg-[#111C44] ${c.glow} p-5 flex flex-col gap-3`}>
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.015]"
                style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 4px)" }}
            />
            <div className="flex items-start justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${c.bg} border ${c.border}`}>
                    <Icon size={17} className={`${c.text} ${pulse ? "animate-pulse drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]" : ""}`} />
                </div>
                {/* @LOGIC-DEV: 'delta' is a formatted string (e.g. "+3.2%", "+1").
                    Compute in parent by comparing current stats vs. previous period stats. */}
                {hasValue && delta && (
                    <div className={`flex items-center gap-1 rounded-full border ${c.border} ${c.bg} px-2 py-0.5`}>
                        <DeltaIcon size={10} className={c.text} />
                        <span className={`font-mono text-[10px] font-bold ${c.text}`}>{delta}</span>
                    </div>
                )}
            </div>
            <div className="space-y-0.5">
                {/* @LOGIC-DEV: 'value' is a pre-formatted string (e.g. "1,284,930").
                    Format in parent: value={stats.total?.toLocaleString()} */}
                <p className={`font-mono text-3xl font-black tabular-nums ${hasValue ? (pulse ? `${c.text} animate-pulse` : c.text) : "text-gray-700"}`}>
                    {value ?? "—"}
                </p>
                <p className="font-mono text-[10px] tracking-[0.2em] text-gray-500 uppercase">{label}</p>
            </div>
            <div className="flex items-center gap-1.5">
                <Clock size={10} className="text-gray-600" />
                {/* @LOGIC-DEV: 'sub' is a string label like "Last 24 hours". Static is fine. */}
                <span className="font-mono text-[10px] text-gray-600">{sub ?? "—"}</span>
            </div>
        </div>
    );
}

/**
 * Dashboard
 * Props:
 *  - onOpenAlert    {function}
 *  - isUploading    {boolean}
 *  - onFileDrop     {function}
 *  - stats          {object}   { total, threats, safe, locations }
 *  - deltas         {object}   { total, threats, safe, locations } — each { value, dir }
 *  - txFeed         {Array}    [{ id, amount, loc, status, score }]
 *  - threatCount    {number}
 *  - onRefresh      {function}
 */
export default function Dashboard({
    onOpenAlert = () => { },
    isUploading = false,
    onFileDrop = () => { },

    // @LOGIC-DEV: 'stats' object populated from GET /api/v1/stats/summary (backend to implement).
    //   Shape: { total: string, threats: number, safe: string, locations: number }
    //   Initialize as empty: const [stats, setStats] = useState({});
    stats = {},

    // @LOGIC-DEV: 'deltas' shows period-over-period change per stat.
    //   Compute in parent as: const delta = ((current - previous) / previous * 100).toFixed(1)
    //   Shape per key: { value: '+3.2%', dir: 'up' | 'down' }
    deltas = {},

    // @LOGIC-DEV: 'txFeed' is an Array of transaction rows from live stream.
    //   Each item: { id: string, amount: string, loc: string, status: 'SAFE'|'THREAT', score: string }
    //   Source: Poll GET /api/v1/predict/live every 5s, or subscribe to WebSocket.
    txFeed = [],

    // @LOGIC-DEV: 'threatCount' is an Integer (or null before data loads).
    //   Source: stats.threats  OR  alerts.filter(a => !a.resolved).length
    //   Drives pulse animation and button label text.
    threatCount = null,

    // @LOGIC-DEV: 'onRefresh' re-runs all dashboard API calls.
    //   Pass: onRefresh={loadDashboard} where loadDashboard is your async fetch function.
    onRefresh = () => { },
}) {
    const hudCards = [
        // @LOGIC-DEV: All values come from the 'stats' prop.
        //   stats.total → "Total Transactions" — formatted string from backend.
        //   stats.threats → "Threats Detected" — Integer. pulse=true animates if > 0.
        //   stats.safe → "Safe Transactions" — formatted string.
        //   stats.locations → "Unique Locations" — Integer country count.
        { id: "total", label: "Total Transactions", value: stats.total, delta: deltas.total?.value, deltaDir: deltas.total?.dir ?? "up", sub: "Last 24 hours", icon: Activity, color: "blue" },
        { id: "threats", label: "Threats Detected", value: stats.threats, delta: deltas.threats?.value, deltaDir: deltas.threats?.dir ?? "up", sub: "Requires action", icon: AlertTriangle, color: "red", pulse: true },
        { id: "safe", label: "Safe Transactions", value: stats.safe, delta: deltas.safe?.value, deltaDir: deltas.safe?.dir ?? "up", sub: "Cleared by engine", icon: CheckCircle2, color: "emerald" },
        { id: "geo", label: "Unique Locations", value: stats.locations, delta: deltas.locations?.value, deltaDir: deltas.locations?.dir ?? "up", sub: "Countries active", icon: MapPin, color: "violet" },
    ];

    return (
        <div className="p-6 space-y-6 font-sans">

            {/* ── Topbar ── */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">
                        Operations Dashboard
                    </h1>
                    <p className="font-mono text-xs text-gray-500 tracking-wide">
                        Real-time fraud detection &mdash; GhostTap Engine
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        {/* @LOGIC-DEV: "Engine Online" text could reflect real health check state.
                            Bind to: systemStatus.label === 'ENGINE OFFLINE' ? 'Engine Offline' : 'Engine Online' */}
                        <span className="font-mono text-[11px] text-emerald-400 font-bold tracking-widest uppercase">Engine Online</span>
                    </div>
                    {/* @LOGIC-DEV: onOpenAlert → setShowModal(true) in App.jsx. Opens the AlertModal overlay. */}
                    <button
                        onClick={onOpenAlert}
                        className="flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-red-300 transition hover:bg-red-500/20"
                    >
                        <AlertTriangle size={13} className="animate-pulse" />
                        {/* @LOGIC-DEV: 'threatCount' is an Integer.
                            Source: stats.threats  OR  alerts.filter(a => !a.resolved).length */}
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">
                            {threatCount != null ? `${threatCount} Threat${threatCount !== 1 ? "s" : ""}` : "Threats"}
                        </span>
                    </button>
                    {/* @LOGIC-DEV: onRefresh re-calls all dashboard fetch functions. Pass: onRefresh={loadDashboard} */}
                    <button
                        onClick={onRefresh}
                        className="flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-blue-300 transition hover:bg-blue-500/20"
                    >
                        <RefreshCw size={13} />
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">Refresh</span>
                    </button>
                </div>
            </div>

            {/* ── HUD Cards ── */}
            {/* @LOGIC-DEV: Each card value comes from the 'stats' prop (populated via GET /api/v1/stats/summary).
                Cards show '—' until the API responds. No loading skeleton needed — empty state handles it. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {hudCards.map((card) => <HudCard key={card.id} {...card} />)}
            </div>

            {/* ── Content Grid ── */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* @LOGIC-DEV: DataIngestion receives isUploading + onFileDrop from App.jsx.
                    onFileDrop triggers POST /api/v1/predict/batch with the CSV FormData. */}
                <DataIngestion isUploading={isUploading} onFileDrop={onFileDrop} />

                {/* Live TX Feed */}
                <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                    <div className="flex items-center justify-between border-b border-blue-500/20 px-5 py-3">
                        <div className="flex items-center gap-2.5">
                            <Activity size={15} className="text-blue-400" />
                            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-blue-300 uppercase">Live TX Feed</span>
                        </div>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                            LIVE
                        </span>
                    </div>
                    <div className="divide-y divide-blue-500/10 px-5">
                        {/* @LOGIC-DEV: 'txFeed' is an Array. Each item is a TransactionResponse:
                            { id: string, amount: string, loc: string, status: 'SAFE'|'THREAT', score: string }
                            Derive status from TransactionResponse.is_fraud:
                              status: tx.is_fraud ? 'THREAT' : 'SAFE'
                              score:  tx.fraud_score.toFixed(2)
                            Source: poll GET /api/v1/predict/live every 5s, or use WebSocket. */}
                        {txFeed.length === 0 ? (
                            <div className="flex items-center justify-center py-10">
                                <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">Awaiting stream…</p>
                            </div>
                        ) : (
                            txFeed.map((tx) => (
                                <div key={tx.id} className="flex items-center justify-between py-3">
                                    <div className="space-y-0.5">
                                        <p className="font-mono text-[11px] font-bold text-white tracking-wider">{tx.id}</p>
                                        <p className="font-mono text-[10px] text-gray-600">{tx.loc}</p>
                                    </div>
                                    <div className="text-right space-y-0.5">
                                        <p className="font-mono text-[11px] font-bold text-gray-300">{tx.amount}</p>
                                        {/* @LOGIC-DEV: 'tx.status' is 'SAFE' or 'THREAT'. Derived from is_fraud boolean.
                                            'tx.score' is fraud_score formatted as string: tx.fraud_score.toFixed(2) */}
                                        <span className={`inline-block rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest uppercase
                                            ${tx.status === "THREAT"
                                                ? "bg-red-500/15 text-red-400 border border-red-500/30"
                                                : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"}`}>
                                            {tx.status} · {tx.score}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
