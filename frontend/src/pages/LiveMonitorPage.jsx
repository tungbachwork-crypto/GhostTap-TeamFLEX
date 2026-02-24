import { Activity, Wifi, Zap, Clock } from "lucide-react";

// @LOGIC-DEV: ──────────────────────────────────────────────────────────────
// PAGE: LiveMonitorPage
// PURPOSE: Real-time transaction stream with per-row ML score display.
//
// REQUIRED STATE (App.jsx):
//   const [txFeed, setTxFeed]           = useState([]);
//   const [streamStats, setStreamStats] = useState({});
//
// API — choose one:
//   OPTION A REST poll every 3s:
//     useEffect(() => {
//       const id = setInterval(async () => {
//         const res = await api.get('/api/v1/predict/live'); // backend to implement
//         setTxFeed(res.data.slice(0, 50));
//       }, 3000);
//       return () => clearInterval(id);
//     }, []);
//
//   OPTION B WebSocket (recommended):
//     useEffect(() => {
//       const ws = new WebSocket('ws://localhost:8000/ws/feed'); // backend to implement
//       ws.onmessage = (e) => {
//         const tx = JSON.parse(e.data);
//         setTxFeed(prev => [tx, ...prev].slice(0, 50));
//       };
//       return () => ws.close();
//     }, []);
//
// PROPS CONTRACT:
//   txFeed      {Array}  — [{ id, amount, loc, status:'SAFE'|'THREAT', score, ms }]
//   streamStats {object} — { txPerSec: number, threatsPerHr: number, uptime: string }
// ──────────────────────────────────────────────────────────────────────────

export default function LiveMonitorPage({
    // @LOGIC-DEV: 'txFeed' — Array, max 50 entries. Derive each item from TransactionResponse:
    //   { id: tx.transaction_id, amount: formatCurrency(tx.amount), loc: tx.location,
    //     status: tx.is_fraud ? 'THREAT' : 'SAFE', score: tx.fraud_score.toFixed(2), ms: `${tx.latency_ms}ms` }
    txFeed = [],
    // @LOGIC-DEV: 'streamStats' — object from GET /api/v1/stats/stream (backend to implement).
    //   { txPerSec: number, threatsPerHr: number, uptime: string }
    streamStats = {},
}) {
    const statsRow = [
        { label: "TX/sec", value: streamStats.txPerSec, icon: Activity, color: "text-blue-400" },
        { label: "Threats/hr", value: streamStats.threatsPerHr, icon: Zap, color: "text-red-400" },
        { label: "Engine Uptime", value: streamStats.uptime, icon: Clock, color: "text-emerald-400" },
    ];

    return (
        <div className="p-6 space-y-6 font-sans">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">Live Monitor</h1>
                    <p className="font-mono text-xs text-gray-500">Real-time transaction stream</p>
                </div>
                {/* @LOGIC-DEV: Toggle this badge based on WebSocket/poll connection state:
                    isConnected → green "Streaming Live" | !isConnected → red "Disconnected" */}
                <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2">
                    <Wifi size={12} className="text-emerald-400" />
                    <span className="font-mono text-[10px] font-bold text-emerald-400 tracking-widest uppercase animate-pulse">
                        Streaming Live
                    </span>
                </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-3 gap-4">
                {statsRow.map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="flex items-center gap-4 rounded-2xl border border-blue-500/30 bg-[#111C44] p-5">
                        <Icon size={22} className={`${color} shrink-0`} />
                        <div>
                            {/* @LOGIC-DEV: Shows '—' until streamStats prop is populated from API. */}
                            <p className={`font-mono text-2xl font-black tabular-nums ${value != null ? color : "text-gray-700"}`}>
                                {value ?? "—"}
                            </p>
                            <p className="font-mono text-[10px] tracking-widest text-gray-600 uppercase">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Live feed table */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                <div className="flex items-center justify-between border-b border-blue-500/20 px-5 py-3">
                    <div className="flex items-center gap-2">
                        <Activity size={14} className="text-blue-400" />
                        <span className="font-mono text-xs font-semibold tracking-widest text-blue-300 uppercase">Transaction Stream</span>
                    </div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        LIVE
                    </span>
                </div>

                <div className="grid grid-cols-5 gap-4 border-b border-blue-500/10 px-5 py-2">
                    {["TX ID", "Amount", "Location", "Latency", "Status"].map((h) => (
                        <span key={h} className="font-mono text-[9px] tracking-widest text-gray-600 uppercase">{h}</span>
                    ))}
                </div>

                {/* @LOGIC-DEV: 'txFeed' rows. First row (i===0) gets highlight — it's the newest TX.
                    Cap array to 50 in parent to prevent DOM bloat. */}
                {txFeed.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                        <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">Awaiting stream…</p>
                    </div>
                ) : (
                    txFeed.map((tx, i) => (
                        <div
                            key={tx.id}
                            className={`grid grid-cols-5 gap-4 items-center border-b border-blue-500/10 px-5 py-3.5 transition hover:bg-blue-500/5 ${i === 0 ? "bg-blue-500/5" : ""}`}
                        >
                            {/* @LOGIC-DEV: tx.id → TransactionResponse.transaction_id (string) */}
                            <span className="font-mono text-xs font-bold text-white tracking-wider">{tx.id}</span>
                            {/* @LOGIC-DEV: tx.amount → pre-formatted currency string */}
                            <span className="font-mono text-xs font-semibold text-gray-300">{tx.amount}</span>
                            {/* @LOGIC-DEV: tx.loc → "City, Country" */}
                            <span className="font-mono text-xs text-gray-500">{tx.loc}</span>
                            {/* @LOGIC-DEV: tx.ms → engine inference latency e.g. "9ms" (backend to expose) */}
                            <span className="font-mono text-xs text-violet-400">{tx.ms}</span>
                            {/* @LOGIC-DEV: tx.status → 'SAFE'|'THREAT' derived from is_fraud boolean.
                                tx.score → fraud_score.toFixed(2) */}
                            <span className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-widest uppercase
                                ${tx.status === "THREAT"
                                    ? "border-red-500/40 bg-red-500/15 text-red-400"
                                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>
                                {tx.status} · {tx.score}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
