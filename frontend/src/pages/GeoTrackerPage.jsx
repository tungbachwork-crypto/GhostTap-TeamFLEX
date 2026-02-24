import { MapPin, AlertTriangle } from "lucide-react";

// @LOGIC-DEV: ──────────────────────────────────────────────────────────────
// PAGE: GeoTrackerPage
// PURPOSE: Table of transaction origins by country with risk classification.
//
// REQUIRED STATE (App.jsx):
//   const [geoLocations, setGeoLocations] = useState([]);
//   const [geoSummary, setGeoSummary]     = useState({});
//
// API CALL:
//   GET /api/v1/stats/geo   (backend to implement)
//   Response shape:
//   {
//     summary: {
//       activeCountries: number,   // count of countries with TX > 0
//       highRiskZones:   number,   // countries where risk === 'HIGH'
//       cleanRegions:    number,   // countries where risk === 'SAFE'
//     },
//     locations: [
//       {
//         country: string,            // "United Arab Emirates"
//         code:    string,            // "AE"
//         flag:    string,            // emoji flag "🇦🇪"
//         tx:      number,            // total transaction count
//         threats: number,            // threat count
//         risk:    'HIGH'|'MEDIUM'|'SAFE'
//       }
//     ]
//   }
//
//   Derive risk from threats count:
//     threats >= 3 → 'HIGH'
//     threats >= 1 → 'MEDIUM'
//     threats === 0 → 'SAFE'
//
// PROPS CONTRACT:
//   locations {Array}  — see location item shape above
//   summary   {object} — { activeCountries, highRiskZones, cleanRegions }
// ──────────────────────────────────────────────────────────────────────────

const RISK_BADGE = {
    HIGH: "border-red-500/50 bg-red-500/10 text-red-400",
    MEDIUM: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
    SAFE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
};

export default function GeoTrackerPage({
    // @LOGIC-DEV: 'locations' is an Array from GET /api/v1/stats/geo.
    //   Each item: { country, code, flag, tx, threats, risk }
    //   Derive 'risk' from threats count (see thresholds above).
    locations = [],
    // @LOGIC-DEV: 'summary' is an object from GET /api/v1/stats/geo.
    //   { activeCountries: number, highRiskZones: number, cleanRegions: number }
    summary = {},
}) {
    const summaryCards = [
        // @LOGIC-DEV: summary.activeCountries → Integer. Count of countries with tx > 0.
        { label: "Active Countries", value: summary.activeCountries, color: "text-blue-400", border: "border-blue-500/30" },
        // @LOGIC-DEV: summary.highRiskZones → Integer. Locations where risk === 'HIGH'.
        { label: "High-Risk Zones", value: summary.highRiskZones, color: "text-red-400", border: "border-red-500/40" },
        // @LOGIC-DEV: summary.cleanRegions → Integer. Locations where risk === 'SAFE'.
        { label: "Clean Regions", value: summary.cleanRegions, color: "text-emerald-400", border: "border-emerald-500/30" },
    ];

    return (
        <div className="p-6 space-y-6 font-sans">
            <div>
                <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">Geo Tracker</h1>
                {/* @LOGIC-DEV: Subtitle uses locations.length dynamically — no static text. */}
                <p className="font-mono text-xs text-gray-500">
                    Transaction origin monitoring
                    {locations.length > 0 ? ` across ${locations.length} active countries` : ""}
                </p>
            </div>

            {/* Summary strip */}
            {/* @LOGIC-DEV: Shows '—' until summary prop is populated. */}
            <div className="grid grid-cols-3 gap-4">
                {summaryCards.map(({ label, value, color, border }) => (
                    <div key={label} className={`rounded-2xl border ${border} bg-[#111C44] p-5`}>
                        <p className={`font-mono text-3xl font-black tabular-nums ${value != null ? color : "text-gray-700"}`}>
                            {value ?? "—"}
                        </p>
                        <p className="font-mono text-[10px] tracking-widest text-gray-600 uppercase mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Map placeholder */}
            {/* @LOGIC-DEV: This grid panel is a placeholder for a real map library.
                Recommended: react-leaflet or Mapbox GL JS.
                Install: npm install react-leaflet leaflet
                Feed location coordinates from the 'locations' array to plot heat markers.
                Each marker's color = RISK_BADGE color based on loc.risk. */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                <div className="flex items-center gap-2.5 border-b border-blue-500/20 px-5 py-3">
                    <MapPin size={14} className="text-blue-400" />
                    <span className="font-mono text-xs font-semibold tracking-widest text-blue-300 uppercase">World Heatmap</span>
                </div>
                <div className="flex items-center justify-center h-48 bg-[#0d1533] relative overflow-hidden">
                    <div
                        className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: "linear-gradient(rgba(59,130,246,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.5) 1px,transparent 1px)", backgroundSize: "40px 40px" }}
                    />
                    <div className="text-center z-10">
                        <p className="font-mono text-sm text-blue-400/50 tracking-[0.5em] uppercase">Interactive Map</p>
                        <p className="font-mono text-[10px] text-gray-700 mt-1">Connect mapping library for live heatmap</p>
                    </div>
                    <div className="absolute top-8 right-24 h-12 w-12 rounded-full bg-red-500/20 blur-xl animate-pulse" />
                    <div className="absolute top-12 right-32 h-8 w-8 rounded-full bg-red-500/30 blur-md animate-pulse" />
                    <div className="absolute bottom-10 left-24 h-16 w-16 rounded-full bg-blue-500/10 blur-2xl" />
                </div>
            </div>

            {/* Country table */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                <div className="grid grid-cols-5 gap-4 border-b border-blue-500/20 px-5 py-3">
                    {["Country", "Code", "Total TX", "Threats", "Risk Level"].map((h) => (
                        <span key={h} className="font-mono text-[9px] tracking-widest text-gray-600 uppercase">{h}</span>
                    ))}
                </div>
                {/* @LOGIC-DEV: 'locations' rows from GET /api/v1/stats/geo.
                    Empty state shown before API responds. */}
                {locations.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                        <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">No location data</p>
                    </div>
                ) : (
                    locations.map((loc) => (
                        <div key={loc.code} className="grid grid-cols-5 gap-4 items-center border-b border-blue-500/10 px-5 py-3.5 hover:bg-blue-500/5 transition">
                            <span className="font-mono text-xs font-semibold text-white flex items-center gap-2">
                                {/* @LOGIC-DEV: loc.flag → emoji string. loc.country → full country name string. */}
                                {loc.flag && <span>{loc.flag}</span>}{loc.country}
                            </span>
                            {/* @LOGIC-DEV: loc.code → ISO 2-letter country code string */}
                            <span className="font-mono text-xs text-gray-500 tracking-widest">{loc.code}</span>
                            {/* @LOGIC-DEV: loc.tx → number. Format as: loc.tx.toLocaleString() */}
                            <span className="font-mono text-xs font-bold text-gray-300 tabular-nums">{loc.tx?.toLocaleString()}</span>
                            {/* @LOGIC-DEV: loc.threats → Integer. 0 = safe (green), >0 = red with icon. */}
                            <span className="font-mono text-xs font-bold flex items-center gap-1.5">
                                {loc.threats > 0
                                    ? <><AlertTriangle size={11} className="text-red-400" /><span className="text-red-400">{loc.threats}</span></>
                                    : <span className="text-emerald-400">0</span>}
                            </span>
                            {/* @LOGIC-DEV: loc.risk → 'HIGH'|'MEDIUM'|'SAFE'.
                                Derive from threats: >=3→HIGH, >=1→MEDIUM, 0→SAFE */}
                            <span className={`inline-flex w-fit rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-widest uppercase ${RISK_BADGE[loc.risk] ?? RISK_BADGE.SAFE}`}>
                                {loc.risk}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
