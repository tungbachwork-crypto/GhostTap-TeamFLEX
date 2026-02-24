import { AlertTriangle, ShieldAlert, Clock, Ban, Eye } from "lucide-react";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// PAGE: AlertsPage
// PURPOSE: Full table of all flagged transactions, with Block / View actions.
//
// REQUIRED STATE (declare in App.jsx):
//   const [alerts, setAlerts] = useState([]);
//
// API CALLS:
//   1. On mount → GET /api/v1/alerts           (backend to implement)
//      Response: Array of alert objects (see item shape below)
//   2. Per row Block → POST /api/v1/alerts/{id}/block  (backend to implement)
//   3. Per row View  → GET  /api/v1/alerts/{id}        (backend to implement)
//
// ALERT ITEM SHAPE (each element of the 'alerts' prop Array):
//   {
//     id:       string,   // e.g. "ALT-0041"
//     card:     string,   // masked card number e.g. "**** 4821"
//     amount:   string,   // formatted e.g. "$99,000.00"
//     loc:      string,   // "City, Country"
//     score:    number,   // float 0–1 (fraud_score from TransactionResponse)
//     severity: string,   // 'CRITICAL'|'HIGH'|'MEDIUM'|'LOW'
//     time:     string,   // relative time string e.g. "2 min ago"
//   }
//
//   Derive severity from fraud_score:
//     score >= 0.9  → 'CRITICAL'
//     score >= 0.75 → 'HIGH'
//     score >= 0.6  → 'MEDIUM'
//     score <  0.6  → 'LOW'
//
// PROPS CONTRACT:
//   alerts      {Array}    — See item shape above. Default [].
//   onOpenAlert {function} — Opens global AlertModal.
//   onBlock     {function} — Called with (alertId). POST /api/v1/alerts/{id}/block
//   onView      {function} — Called with (alertId). GET  /api/v1/alerts/{id}
// ─────────────────────────────────────────────────────────────────────────────

const SEVERITY = {
    CRITICAL: "border-red-500/60 bg-red-500/10 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]",
    HIGH: "border-orange-500/50 bg-orange-500/10 text-orange-400",
    MEDIUM: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
    LOW: "border-gray-600/40 bg-gray-600/10 text-gray-400",
};

/**
 * AlertsPage
 * Props:
 *  - alerts      {Array}    [{ id, card, amount, loc, score, severity, time }]
 *  - onOpenAlert {function} Opens global AlertModal
 *  - onBlock     {function} Called with alert id when Block is clicked
 *  - onView      {function} Called with alert id when View is clicked
 */
export default function AlertsPage({
    // @LOGIC-DEV: 'alerts' is an Array. Populated from GET /api/v1/alerts on mount.
    //   Each item must include: id, card, amount, loc, score (float), severity, time
    //   Derive severity from fraud_score using the thresholds above.
    alerts = [],

    // @LOGIC-DEV: 'onOpenAlert' opens the global AlertModal overlay.
    //   Pass: () => setShowModal(true) from App.jsx.
    onOpenAlert = () => { },

    // @LOGIC-DEV: 'onBlock' is called with the alert's id string.
    //   Implement: async (id) => {
    //     await api.post(`/api/v1/alerts/${id}/block`);  // backend to implement
    //     setAlerts(prev => prev.filter(a => a.id !== id));
    //   }
    onBlock = () => { },

    // @LOGIC-DEV: 'onView' is called with the alert's id string.
    //   Implement: async (id) => {
    //     const res = await api.get(`/api/v1/alerts/${id}`);  // backend to implement
    //     setModalAlert(res.data);
    //     setShowModal(true);
    //   }
    onView = () => { },
}) {
    return (
        <div className="p-6 space-y-6 font-sans">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">
                        Threat Alerts
                    </h1>
                    {/* @LOGIC-DEV: Subtitle is derived from alerts.length.
                        Plural handled by ternary. No static text needed. */}
                    <p className="font-mono text-xs text-gray-500 tracking-wide">
                        {alerts.length > 0
                            ? `${alerts.length} active threat${alerts.length !== 1 ? "s" : ""} requiring review`
                            : "No active threats"}
                    </p>
                </div>
                {/* @LOGIC-DEV: "Block All Critical" button.
                    Implement: async () => {
                      const criticals = alerts.filter(a => a.severity === 'CRITICAL');
                      await Promise.all(criticals.map(a => api.post(`/api/v1/alerts/${a.id}/block`)));
                      setAlerts(prev => prev.filter(a => a.severity !== 'CRITICAL'));
                    } */}
                <button
                    onClick={onOpenAlert}
                    className="flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-600/15 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-red-400 transition hover:bg-red-600/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                >
                    <Ban size={13} className="animate-pulse" />
                    Block All Critical
                </button>
            </div>

            {/* Table */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] shadow-[0_0_20px_rgba(59,130,246,0.08)] overflow-hidden">
                {/* Table header */}
                <div className="grid grid-cols-7 gap-4 border-b border-blue-500/20 px-6 py-3">
                    {["Alert ID", "Card", "Amount", "Location", "Fraud Score", "Severity", "Actions"].map((h) => (
                        <span key={h} className="font-mono text-[9px] tracking-[0.25em] text-gray-600 uppercase">
                            {h}
                        </span>
                    ))}
                </div>

                {/* @LOGIC-DEV: Table rows are rendered from the 'alerts' prop Array.
                    Empty state shown when no alerts exist (e.g. on first load before API responds). */}
                {alerts.length === 0 ? (
                    <div className="flex items-center justify-center py-16">
                        <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">No alerts to display</p>
                    </div>
                ) : (
                    alerts.map((a) => (
                        <div
                            key={a.id}
                            className="grid grid-cols-7 gap-4 items-center border-b border-blue-500/10 px-6 py-4 transition hover:bg-blue-500/5"
                        >
                            {/* @LOGIC-DEV: a.id → string e.g. "ALT-0041" */}
                            <span className="font-mono text-xs font-bold text-white tracking-wider">{a.id}</span>
                            {/* @LOGIC-DEV: a.card → masked card number e.g. "**** 4821" */}
                            <span className="font-mono text-xs text-gray-400">{a.card}</span>
                            {/* @LOGIC-DEV: a.amount → pre-formatted currency string */}
                            <span className="font-mono text-xs font-bold text-gray-200">{a.amount}</span>
                            {/* @LOGIC-DEV: a.loc → "City, Country Code" string */}
                            <span className="font-mono text-xs text-gray-500">{a.loc}</span>

                            {/* Score bar */}
                            {/* @LOGIC-DEV: a.score is a float 0–1 from TransactionResponse.fraud_score.
                                The bar width is: `${a.score * 100}%`
                                The displayed value: a.score.toFixed(2) */}
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 w-16 rounded-full bg-gray-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-red-500"
                                        style={{ width: `${a.score * 100}%` }}
                                    />
                                </div>
                                <span className="font-mono text-[10px] font-bold text-gray-300 tabular-nums">
                                    {a.score.toFixed(2)}
                                </span>
                            </div>

                            {/* @LOGIC-DEV: a.severity is 'CRITICAL'|'HIGH'|'MEDIUM'|'LOW'.
                                Derive from fraud_score — see thresholds at top of file. */}
                            <span
                                className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-widest uppercase ${SEVERITY[a.severity] ?? SEVERITY.LOW}`}
                            >
                                {a.severity === "CRITICAL" && <AlertTriangle size={9} className="animate-pulse" />}
                                {a.severity}
                            </span>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                {/* @LOGIC-DEV: onBlock(a.id) → POST /api/v1/alerts/{id}/block
                                    Then remove from state: setAlerts(prev => prev.filter(x => x.id !== a.id)) */}
                                <button
                                    onClick={() => onBlock(a.id)}
                                    className="flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1 font-mono text-[9px] font-bold text-red-400 tracking-widest uppercase transition hover:bg-red-500/20"
                                >
                                    <Ban size={9} />
                                    Block
                                </button>
                                {/* @LOGIC-DEV: onView(a.id) → GET /api/v1/alerts/{id}
                                    Set modalAlert state and open AlertModal. */}
                                <button
                                    onClick={() => onView(a.id)}
                                    className="flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 font-mono text-[9px] font-bold text-blue-400 tracking-widest uppercase transition hover:bg-blue-500/20"
                                >
                                    <Eye size={9} />
                                    View
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer count */}
            {/* @LOGIC-DEV: Driven entirely by alerts.length — no static text here. */}
            <div className="flex items-center gap-2">
                <Clock size={11} className="text-gray-600" />
                <span className="font-mono text-[10px] text-gray-600">
                    {alerts.length > 0
                        ? `Showing ${alerts.length} active alert${alerts.length !== 1 ? "s" : ""}`
                        : "No active alerts"}
                </span>
            </div>
        </div>
    );
}
