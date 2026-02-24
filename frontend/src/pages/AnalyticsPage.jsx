import { TrendingUp, DollarSign, PieChart, BarChart2 } from "lucide-react";

// @LOGIC-DEV: ──────────────────────────────────────────────────────────────
// PAGE: AnalyticsPage
// PURPOSE: KPI summary cards and monthly bar chart of TX volume vs threats.
//
// REQUIRED STATE (App.jsx):
//   const [kpis, setKpis]       = useState({});
//   const [monthly, setMonthly] = useState([]);
//
// API CALLS:
//   GET /api/v1/stats/analytics   (backend to implement)
//   Response shape:
//   {
//     kpis: {
//       fraudRate:    string,  // "0.0005%"  — (threats / total) * 100
//       totalBlocked: string,  // "$218K"    — sum of fraudulent transaction amounts
//       savedFunds:   string,  // "$1.2M"    — estimated losses prevented
//       avgScore:     string,  // "0.023"    — mean fraud_score across all transactions
//     },
//     monthly: [
//       { month: string, tx: number, threats: number },  // e.g. { month: "Feb", tx: 1285, threats: 7 }
//     ]
//   }
//
// PROPS CONTRACT:
//   kpis    {object} — { fraudRate, totalBlocked, savedFunds, avgScore } (all strings)
//   monthly {Array}  — [{ month: string, tx: number, threats: number }]
// ──────────────────────────────────────────────────────────────────────────

export default function AnalyticsPage({
    // @LOGIC-DEV: 'kpis' is an object from GET /api/v1/stats/analytics.
    //   All values are pre-formatted strings. Initialize: const [kpis, setKpis] = useState({});
    kpis = {},
    // @LOGIC-DEV: 'monthly' is an Array from GET /api/v1/stats/analytics.
    //   Each item: { month: string, tx: number, threats: number }
    //   Bar heights are calculated as percentage of max tx / max threats.
    monthly = [],
}) {
    const maxTx = monthly.length > 0 ? Math.max(...monthly.map((m) => m.tx)) : 1;
    const maxThreats = monthly.length > 0 ? Math.max(...monthly.map((m) => m.threats)) : 1;

    const kpiCards = [
        // @LOGIC-DEV: kpis.fraudRate → string e.g. "0.0005%". Compute: (threats/total*100).toFixed(4)+"%"
        { label: "Fraud Rate", value: kpis.fraudRate, icon: PieChart, color: "text-violet-400", border: "border-violet-500/30" },
        // @LOGIC-DEV: kpis.totalBlocked → string e.g. "$218K". Sum of is_fraud=true transaction amounts.
        { label: "Total Blocked", value: kpis.totalBlocked, icon: DollarSign, color: "text-red-400", border: "border-red-500/30" },
        // @LOGIC-DEV: kpis.savedFunds → string e.g. "$1.2M". Estimated prevented losses (backend to define formula).
        { label: "Saved Funds", value: kpis.savedFunds, icon: TrendingUp, color: "text-emerald-400", border: "border-emerald-500/30" },
        // @LOGIC-DEV: kpis.avgScore → string e.g. "0.023". Mean fraud_score across all transactions.
        { label: "Avg Score", value: kpis.avgScore, icon: BarChart2, color: "text-blue-400", border: "border-blue-500/30" },
    ];

    return (
        <div className="p-6 space-y-6 font-sans">
            <div>
                <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">Analytics</h1>
                <p className="font-mono text-xs text-gray-500">Fraud trend analysis</p>
            </div>

            {/* KPI row */}
            {/* @LOGIC-DEV: Cards show '—' until kpis object is populated from API. */}
            <div className="grid grid-cols-4 gap-4">
                {kpiCards.map(({ label, value, icon: Icon, color, border }) => (
                    <div key={label} className={`rounded-2xl border ${border} bg-[#111C44] p-5 space-y-2`}>
                        <Icon size={18} className={color} />
                        <p className={`font-mono text-2xl font-black tabular-nums ${value != null ? color : "text-gray-700"}`}>
                            {value ?? "—"}
                        </p>
                        <p className="font-mono text-[10px] tracking-widest text-gray-600 uppercase">{label}</p>
                    </div>
                ))}
            </div>

            {/* Bar chart */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                <div className="flex items-center gap-2.5 border-b border-blue-500/20 px-5 py-3">
                    <BarChart2 size={14} className="text-blue-400" />
                    <span className="font-mono text-xs font-semibold tracking-widest text-blue-300 uppercase">Monthly Transactions vs Threats</span>
                </div>
                <div className="px-5 py-6">
                    {/* @LOGIC-DEV: 'monthly' is an Array. Empty state shown before data loads.
                        Each bar's height is computed as a percentage of maxTx / maxThreats.
                        Source: GET /api/v1/stats/analytics → monthly array. */}
                    {monthly.length === 0 ? (
                        <div className="flex items-center justify-center h-40">
                            <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">No data available</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-end gap-6 h-40">
                                {monthly.map(({ month, tx, threats }) => (
                                    <div key={month} className="flex-1 flex flex-col items-center gap-2">
                                        <div className="w-full flex items-end gap-1 h-32">
                                            {/* @LOGIC-DEV: Blue bar height = tx / maxTx * 100% */}
                                            <div
                                                className="flex-1 rounded-t-md bg-blue-500/30 border-t border-blue-400/50 transition-all"
                                                style={{ height: `${(tx / maxTx) * 100}%` }}
                                                title={`${tx.toLocaleString()} TX`}
                                            />
                                            {/* @LOGIC-DEV: Red bar height = threats / maxThreats * 60% */}
                                            <div
                                                className="flex-1 rounded-t-md bg-red-500/40 border-t border-red-400/50"
                                                style={{ height: `${(threats / maxThreats) * 60}%` }}
                                                title={`${threats} threats`}
                                            />
                                        </div>
                                        {/* @LOGIC-DEV: month → short string label e.g. "Feb" */}
                                        <span className="font-mono text-[10px] text-gray-600">{month}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex items-center gap-5 mt-4">
                                <span className="flex items-center gap-1.5 font-mono text-[10px] text-blue-400">
                                    <span className="inline-block h-2 w-4 rounded-sm bg-blue-500/50 border border-blue-400/50" />
                                    Transactions (K)
                                </span>
                                <span className="flex items-center gap-1.5 font-mono text-[10px] text-red-400">
                                    <span className="inline-block h-2 w-4 rounded-sm bg-red-500/50 border border-red-400/50" />
                                    Threats
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
