import { ShieldAlert, Zap, AlertTriangle, X, Ban } from "lucide-react";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// COMPONENT: AlertModal
// PURPOSE:   Full-screen threat overlay shown when a CRITICAL fraud event fires.
//
// REQUIRED STATE (declare in App.jsx, pass down as props):
//   const [showModal, setShowModal]   = useState(false);
//   const [modalAlert, setModalAlert] = useState(null);  // the specific alert object
//   const [isBlocking, setIsBlocking] = useState(false); // loading state for block action
//
// PROPS CONTRACT:
//   threatCount  {number|null} — Integer count of flagged transactions.
//                                Source: alerts.filter(a => a.severity === 'CRITICAL').length
//                                If > 0, the pulse animation on the Zap icon is active.
//   warnings     {string[]}   — Array of human-readable flag strings.
//                                Build from TransactionResponse.velocity_flags object.
//                                Example: ["Anomalous velocity on linked card", "Geo mismatch"]
//   onBlockClick {function}   — Async handler. See @LOGIC-DEV below for implementation.
//   onDismiss    {function}   — Closes modal: () => { setShowModal(false); setModalAlert(null); }
// ─────────────────────────────────────────────────────────────────────────────

/**
 * AlertModal — Cybersecurity threat alert popup.
 *
 * Props:
 *  - threatCount  {number|null}  Number of detected threats
 *  - warnings     {string[]}     List of warning messages to display
 *  - onBlockClick {function}     Handler for "BLOCK CARD NOW"
 *  - onDismiss    {function}     Handler for dismissing the modal
 */
export default function AlertModal({
    // @LOGIC-DEV: 'threatCount' comes from alerts state. Example:
    //   threatCount={alerts.filter(a => a.severity === 'CRITICAL').length}
    threatCount = null,

    // @LOGIC-DEV: 'warnings' is built from TransactionResponse.velocity_flags.
    //   The backend returns velocity_flags as a dict — convert its values to an array:
    //   warnings={Object.values(modalAlert?.velocity_flags ?? {})}
    warnings = [],

    // @LOGIC-DEV: 'onBlockClick' should:
    //   1. Set isBlocking = true
    //   2. Call POST /api/v1/alerts/{modalAlert.id}/block  (backend to implement)
    //   3. Remove alert from alerts state: setAlerts(prev => prev.filter(a => a.id !== modalAlert.id))
    //   4. Close modal: setShowModal(false)
    //   5. Set isBlocking = false in finally block
    onBlockClick = () => { },

    // @LOGIC-DEV: 'onDismiss' should: setShowModal(false); setModalAlert(null);
    onDismiss = () => { },
}) {
    return (
        /* ── Backdrop ── */
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            {/* ── Modal Panel ── */}
            <div className="relative w-full max-w-md mx-4 rounded-2xl border border-red-500/60 bg-[#0f0919] shadow-[0_0_60px_rgba(239,68,68,0.25)] overflow-hidden">

                {/* Scanline overlay */}
                <div
                    className="pointer-events-none absolute inset-0 z-10 opacity-[0.03]"
                    style={{
                        backgroundImage:
                            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 4px)",
                    }}
                />

                {/* Glowing top stripe */}
                <div className="h-1 w-full bg-gradient-to-r from-red-700 via-red-500 to-red-700 animate-pulse" />

                {/* ── Header ── */}
                <div className="flex items-center justify-between px-6 pt-5 pb-3">
                    <div className="flex items-center gap-3">
                        <ShieldAlert
                            size={26}
                            className="text-red-500 animate-pulse drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                        />
                        <span className="font-mono text-xs font-bold tracking-[0.3em] text-red-400 uppercase">
                            THREAT DETECTED
                        </span>
                    </div>
                    {/* @LOGIC-DEV: onDismiss → setShowModal(false); setModalAlert(null); */}
                    <button
                        onClick={onDismiss}
                        className="rounded-full p-1 text-gray-500 transition hover:bg-white/10 hover:text-white"
                        aria-label="Dismiss"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Divider */}
                <div className="mx-6 h-px bg-red-500/20" />

                {/* ── Body ── */}
                <div className="px-6 py-6 space-y-5">
                    {/* Threat count HUD */}
                    <div className="flex flex-col items-center justify-center rounded-xl border border-red-500/30 bg-red-950/30 py-6 gap-2">
                        {/* @LOGIC-DEV: To suppress glow when threatCount is 0:
                            className={`text-red-500 ${threatCount > 0 ? 'animate-pulse drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]' : 'opacity-30'}`} */}
                        <Zap
                            size={36}
                            className="text-red-500 drop-shadow-[0_0_12px_rgba(239,68,68,0.9)] animate-pulse"
                        />
                        {/* @LOGIC-DEV: 'threatCount' is an Integer.
                            Source: alerts.filter(a => a.severity === 'CRITICAL').length
                            Displays as zero-padded 2-digit string when provided. */}
                        <p className="font-mono text-6xl font-black text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.6)] tabular-nums">
                            {threatCount != null ? String(threatCount).padStart(2, "0") : "—"}
                        </p>
                        <p className="font-mono text-xs tracking-widest text-red-400/70 uppercase">
                            Suspicious Transactions Flagged
                        </p>
                    </div>

                    {/* Warning rows */}
                    {/* @LOGIC-DEV: 'warnings' is a string[].
                        Build it from TransactionResponse.velocity_flags (a dict from the backend):
                        const warnings = Object.values(transactionResponse.velocity_flags ?? {});
                        Example velocity_flags: { "velocity": "5 TX in 60s", "geo": "3 countries in 4min" } */}
                    {warnings.length === 0 ? (
                        <p className="font-mono text-xs text-gray-700 text-center tracking-widest uppercase">
                            No warnings
                        </p>
                    ) : (
                        warnings.map((msg, i) => (
                            <div key={i} className="flex items-start gap-3">
                                <AlertTriangle
                                    size={14}
                                    className="mt-0.5 shrink-0 text-yellow-500 drop-shadow-[0_0_6px_rgba(234,179,8,0.7)]"
                                />
                                <p className="font-mono text-xs text-gray-400 leading-relaxed">{msg}</p>
                            </div>
                        ))
                    )}
                </div>

                {/* ── Actions ── */}
                <div className="px-6 pb-6 flex flex-col gap-3">
                    {/* Primary CTA */}
                    {/* @LOGIC-DEV: Wire this button to the block action:
                        async function handleBlock() {
                          setIsBlocking(true);
                          try {
                            await api.post(`/api/v1/alerts/${modalAlert.id}/block`);  // backend to implement
                            setAlerts(prev => prev.filter(a => a.id !== modalAlert.id));
                            setShowModal(false);
                          } catch(err) { console.error(err); }
                          finally { setIsBlocking(false); }
                        }
                        Then pass: onBlockClick={handleBlock}
                        Also show a loading spinner inside the button when isBlocking is true. */}
                    <button
                        onClick={onBlockClick}
                        className="group relative w-full overflow-hidden rounded-xl border border-red-500 bg-red-600/20 px-6 py-3.5 font-mono text-sm font-bold uppercase tracking-[0.25em] text-red-300 transition-all duration-300 hover:bg-red-600/40 hover:text-white hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] active:scale-[0.98]"
                    >
                        {/* Button glow sweep */}
                        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-red-500/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                        <span className="flex items-center justify-center gap-2">
                            <Ban size={16} className="animate-pulse" />
                            BLOCK CARD NOW
                        </span>
                    </button>

                    {/* Secondary */}
                    {/* @LOGIC-DEV: onDismiss → setShowModal(false); setModalAlert(null); */}
                    <button
                        onClick={onDismiss}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-gray-500 transition hover:border-white/20 hover:text-gray-300"
                    >
                        Dismiss &amp; Monitor
                    </button>
                </div>

                {/* Footer status bar */}
                <div className="flex items-center justify-between bg-red-950/20 border-t border-red-500/20 px-6 py-2">
                    <span className="font-mono text-[10px] tracking-widest text-red-500/60 uppercase">
                        GHOSTTAP // THREAT ENGINE
                    </span>
                    {/* @LOGIC-DEV: "LIVE" indicator. Consider toggling this based on
                        WebSocket connection state: isConnected ? 'LIVE' : 'OFFLINE' */}
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-red-500">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
                        LIVE
                    </span>
                </div>
            </div>
        </div>
    );
}
