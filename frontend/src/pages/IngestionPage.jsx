import { FileText, CheckCircle2, Clock, HardDrive } from "lucide-react";
import DataIngestion from "../components/DataIngestion";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// PAGE: IngestionPage
// PURPOSE: Dedicated upload page with stat cards and upload history log.
//
// REQUIRED STATE (declare in App.jsx or this page if local):
//   const [isUploading, setIsUploading]     = useState(false);
//   const [uploadHistory, setUploadHistory] = useState([]);
//   const [ingestionStats, setIngestionStats] = useState({});
//
// API CALLS:
//   1. File upload → POST /api/v1/predict/batch   (multipart/form-data, key: 'file')
//      Response: TransactionResponse[] (list of fraud predictions per row)
//   2. History log → GET /api/v1/uploads/history  (backend to implement)
//      Response: UploadHistory[] (see uploadHistory item shape below)
//
// UPLOAD HISTORY ITEM SHAPE:
//   { name: string, rows: string, status: 'PROCESSED'|'FAILED', time: string, threats: number }
//   Derive 'threats' from POST response: res.data.filter(t => t.is_fraud).length
//
// INGESTION STATS SHAPE  (for the four stat cards):
//   {
//     totalFiles:     number,   // count of historical uploads
//     rowsProcessed:  string,   // total rows processed (formatted)
//     threatsFound:   number,   // sum of threats across all uploads
//     accuracy:       string,   // model accuracy e.g. "99.97%" (from config or backend)
//   }
//
// PROPS CONTRACT:
//   isUploading   {boolean}  — true while POST /api/v1/predict/batch is in flight
//   onFileDrop    {function} — triggers POST /api/v1/predict/batch
//   stats         {object}   — see ingestion stats shape above
//   uploadHistory {Array}    — see upload history item shape above
// ─────────────────────────────────────────────────────────────────────────────

/**
 * IngestionPage
 * Props:
 *  - isUploading   {boolean}
 *  - onFileDrop    {function}
 *  - stats         {object}   { totalFiles, rowsProcessed, threatsFound, accuracy }
 *  - uploadHistory {Array}    [{ name, rows, status, time, threats }]
 */
export default function IngestionPage({
    // @LOGIC-DEV: 'isUploading' is a boolean.
    //   declare: const [isUploading, setIsUploading] = useState(false);
    //   Set true before axios call, false in finally block.
    isUploading = false,

    // @LOGIC-DEV: 'onFileDrop' receives a FileList.
    //   Implement: see handleFileDrop in App.jsx @LOGIC-DEV comment.
    //   Triggers: POST /api/v1/predict/batch
    onFileDrop = () => { },

    // @LOGIC-DEV: 'stats' is an object. Populated by aggregating upload history:
    //   totalFiles:    uploadHistory.length
    //   rowsProcessed: sum of rows across all uploads (formatted: toLocaleString())
    //   threatsFound:  sum of threats across all uploads
    //   accuracy:      from GET /api/v1/config or hardcoded from model evaluation results
    stats = {},

    // @LOGIC-DEV: 'uploadHistory' is an Array. Populated from GET /api/v1/uploads/history
    //   OR built locally by prepending each completed upload to state.
    //   Item shape: { name, rows, status: 'PROCESSED'|'FAILED', time, threats }
    uploadHistory = [],
}) {
    const statCards = [
        // @LOGIC-DEV: Each value comes from the 'stats' prop.
        { label: "Total Files", value: stats.totalFiles, icon: FileText, color: "blue" },
        { label: "Rows Processed", value: stats.rowsProcessed, icon: HardDrive, color: "violet" },
        { label: "Threats Found", value: stats.threatsFound, icon: Clock, color: "red" },
        { label: "Accuracy", value: stats.accuracy, icon: CheckCircle2, color: "emerald" },
    ];

    const colorMap = {
        blue: { border: "border-blue-500/30", text: "text-blue-400", bg: "bg-blue-500/10" },
        violet: { border: "border-violet-500/30", text: "text-violet-400", bg: "bg-violet-500/10" },
        red: { border: "border-red-500/40", text: "text-red-400", bg: "bg-red-500/10" },
        emerald: { border: "border-emerald-500/30", text: "text-emerald-400", bg: "bg-emerald-500/10" },
    };

    return (
        <div className="p-6 space-y-6 font-sans">
            {/* Header */}
            <div>
                <h1 className="font-mono text-lg font-black tracking-widest text-white uppercase">
                    Data Ingestion
                </h1>
                <p className="font-mono text-xs text-gray-500 tracking-wide">
                    Upload CSV transaction files for ML fraud scanning
                </p>
            </div>

            {/* Two-col grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* @LOGIC-DEV: DataIngestion is the drag-drop zone.
                    isUploading and onFileDrop are passed directly from parent state.
                    onFileDrop(files) → POST /api/v1/predict/batch */}
                <DataIngestion isUploading={isUploading} onFileDrop={onFileDrop} />

                {/* Stats cards */}
                <div className="grid grid-cols-2 gap-4">
                    {statCards.map(({ label, value, icon: Icon, color }) => {
                        const t = colorMap[color];
                        return (
                            <div key={label} className={`rounded-2xl border ${t.border} bg-[#111C44] p-5 space-y-2`}>
                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.bg} border ${t.border}`}>
                                    <Icon size={15} className={t.text} />
                                </div>
                                {/* @LOGIC-DEV: 'value' will be null until stats are populated.
                                    Shows '—' in that case. No extra handling needed here. */}
                                <p className={`font-mono text-2xl font-black tabular-nums ${value != null ? t.text : "text-gray-700"}`}>
                                    {value ?? "—"}
                                </p>
                                <p className="font-mono text-[10px] tracking-widest text-gray-600 uppercase">{label}</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Upload history */}
            <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] overflow-hidden">
                <div className="flex items-center gap-2.5 border-b border-blue-500/20 px-5 py-3">
                    <FileText size={14} className="text-blue-400" />
                    <span className="font-mono text-xs font-semibold tracking-[0.2em] text-blue-300 uppercase">
                        Upload History
                    </span>
                </div>

                {/* @LOGIC-DEV: 'uploadHistory' is an Array from props.
                    Options for populating it:
                    a) Prepend to state on each successful upload (client-side only)
                    b) Fetch from GET /api/v1/uploads/history on mount (backend to implement)
                    Keep the most recent 50 entries to avoid performance issues. */}
                {uploadHistory.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                        <p className="font-mono text-xs text-gray-700 tracking-widest uppercase">
                            No uploads yet
                        </p>
                    </div>
                ) : (
                    uploadHistory.map((f) => (
                        <div key={f.name} className="flex items-center justify-between border-b border-blue-500/10 px-5 py-4 hover:bg-blue-500/5 transition">
                            <div className="flex items-center gap-3">
                                <FileText size={15} className="text-blue-400/60 shrink-0" />
                                <div>
                                    {/* @LOGIC-DEV: f.name → original filename string */}
                                    <p className="font-mono text-xs font-bold text-white">{f.name}</p>
                                    {/* @LOGIC-DEV: f.rows → formatted row count string e.g. "124,050"
                                        f.time → relative time string e.g. "Today 18:42" */}
                                    <p className="font-mono text-[10px] text-gray-600">{f.rows} rows · {f.time}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {/* @LOGIC-DEV: f.threats → Integer derived from POST response:
                                    res.data.filter(t => t.is_fraud).length */}
                                <span className="font-mono text-[10px] font-bold text-red-400">
                                    {f.threats} threat{f.threats !== 1 ? "s" : ""}
                                </span>
                                {/* @LOGIC-DEV: f.status → 'PROCESSED' on success, 'FAILED' on error.
                                    Consider adding a FAILED style variant to the badge for error cases. */}
                                <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[9px] font-bold text-emerald-400 tracking-widest uppercase">
                                    <CheckCircle2 size={9} />
                                    {f.status}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
