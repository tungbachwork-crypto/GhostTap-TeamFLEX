import { UploadCloud, FileText, Cpu, Loader2 } from "lucide-react";

// @LOGIC-DEV: ─────────────────────────────────────────────────────────────────
// COMPONENT: DataIngestion
// PURPOSE:   Drag-and-drop CSV upload zone. Triggers batch fraud prediction.
//
// REQUIRED STATE (declare in App.jsx or IngestionPage, pass down as props):
//   const [isUploading, setIsUploading] = useState(false);
//
// API CALL — this component's drop/click triggers:
//   POST /api/v1/predict/batch
//   Content-Type: multipart/form-data
//   Body: FormData with key 'file' → the CSV file object
//   Response: Array of TransactionResponse:
//     [{ transaction_id, is_fraud, fraud_score, risk_level, velocity_flags }, ...]
//
// COMPLETE HANDLER TO IMPLEMENT IN PARENT:
//   async function handleFileDrop(files) {
//     const file = files[0];
//     if (!file || !file.name.endsWith('.csv')) return;
//     setIsUploading(true);
//     try {
//       const formData = new FormData();
//       formData.append('file', file);
//       const res = await api.post('/api/v1/predict/batch', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' },
//       });
//       // res.data: TransactionResponse[]
//       const threats = res.data.filter(t => t.is_fraud).length;
//       // Update upload history, stats, alerts state in parent
//     } catch (err) {
//       console.error('Batch upload failed:', err);
//       // Show toast/error state
//     } finally {
//       setIsUploading(false);
//     }
//   }
//
// PROPS CONTRACT:
//   isUploading {boolean}  — Drives loading vs. idle UI. true while await is pending.
//   onFileDrop  {function} — Called with (FileList). See handler above.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * DataIngestion — Futuristic CSV scanner / drag-drop zone.
 *
 * Props:
 *  - isUploading {boolean}   Whether a file is currently being processed
 *  - onFileDrop  {function}  Called with (FileList) when files are dropped or selected
 */
export default function DataIngestion({
  // @LOGIC-DEV: 'isUploading' is a boolean. Declare in parent:
  //   const [isUploading, setIsUploading] = useState(false);
  //   Set to true before the axios call, false in the finally block.
  isUploading = false,

  // @LOGIC-DEV: 'onFileDrop' receives a FileList object.
  //   Access the first file via: files[0]
  //   Validate it is a .csv before sending to the API.
  onFileDrop = () => { },
}) {
  function handleDrop(e) {
    e.preventDefault();
    // @LOGIC-DEV: e.dataTransfer.files is a FileList passed to onFileDrop.
    //   Parent validates and sends to POST /api/v1/predict/batch
    onFileDrop(e.dataTransfer.files);
  }

  function handleChange(e) {
    // @LOGIC-DEV: e.target.files is a FileList passed to onFileDrop.
    onFileDrop(e.target.files);
  }

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-[#111C44] shadow-[0_0_20px_rgba(59,130,246,0.08)] overflow-hidden">
      {/* ── Header bar ── */}
      <div className="flex items-center justify-between border-b border-blue-500/20 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <Cpu size={16} className="text-blue-400" />
          <span className="font-mono text-xs font-semibold tracking-[0.2em] text-blue-300 uppercase">
            Data Ingestion // CSV Scanner
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-widest text-gray-600 uppercase">
          MODULE-02
        </span>
      </div>

      {/* ── Drop Zone ── */}
      <div className="p-5">
        <label
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="group relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-blue-500/30 bg-blue-950/10 py-14 cursor-pointer transition-all duration-300 hover:border-blue-400/60 hover:bg-blue-950/20 hover:shadow-[inset_0_0_30px_rgba(59,130,246,0.06)]"
        >
          {/* @LOGIC-DEV: onChange passes FileList to onFileDrop → parent's handleFileDrop → POST /api/v1/predict/batch */}
          <input
            type="file"
            accept=".csv"
            className="sr-only"
            onChange={handleChange}
          />

          {/* Corner brackets for HUD feel */}
          {["top-2 left-2 border-t-2 border-l-2", "top-2 right-2 border-t-2 border-r-2",
            "bottom-2 left-2 border-b-2 border-l-2", "bottom-2 right-2 border-b-2 border-r-2"
          ].map((cls, i) => (
            <span
              key={i}
              className={`pointer-events-none absolute h-4 w-4 border-blue-400/50 rounded-[1px] ${cls}`}
            />
          ))}

          {/* @LOGIC-DEV: 'isUploading' boolean switches between loading and idle UI.
                        true  → show spinner + "Scanning Records..." + progress bar
                        false → show upload icon + instructions */}
          {isUploading ? (
            /* ── Uploading State ── */
            <>
              {/* @LOGIC-DEV: While isUploading is true, the POST /api/v1/predict/batch
                                request is in-flight. Consider also tracking upload progress via
                                axios onUploadProgress callback for a real progress bar. */}
              <Loader2
                size={40}
                className="text-blue-400 animate-spin drop-shadow-[0_0_12px_rgba(59,130,246,0.7)]"
              />
              <div className="text-center space-y-1">
                <p className="font-mono text-sm font-semibold text-blue-300 tracking-widest uppercase animate-pulse">
                  Scanning Records...
                </p>
                <p className="font-mono text-xs text-gray-500">
                  Running ML feature extraction pipeline
                </p>
              </div>
              {/* Progress bar */}
              {/* @LOGIC-DEV: Replace the static 3/4 width bar with a real progress value:
                                Track with axios onUploadProgress: (e) => setProgress(Math.round(e.progress * 100))
                                Then: style={{ width: `${progress}%` }} */}
              <div className="w-48 rounded-full h-1 bg-blue-950 overflow-hidden">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_8px_rgba(96,165,250,0.8)] animate-pulse" />
              </div>
            </>
          ) : (
            /* ── Idle State ── */
            <>
              <div className="relative">
                <UploadCloud
                  size={44}
                  className="text-blue-500/70 transition-transform duration-300 group-hover:-translate-y-1 group-hover:text-blue-400 group-hover:drop-shadow-[0_0_16px_rgba(59,130,246,0.7)]"
                />
              </div>
              <div className="text-center space-y-1.5 px-4">
                <p className="font-mono text-sm font-semibold text-blue-300 tracking-widest uppercase">
                  DROP CSV FILE HERE
                </p>
                <p className="font-mono text-xs text-gray-500">
                  or{" "}
                  <span className="text-blue-400 underline underline-offset-2">
                    click to browse
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1">
                <FileText size={11} className="text-blue-500/70" />
                <span className="font-mono text-[10px] text-blue-500/70 tracking-widest uppercase">
                  .CSV format only
                </span>
              </div>
            </>
          )}
        </label>
      </div>

      {/* ── Format hint row ── */}
      {/* @LOGIC-DEV: These three cells display backend configuration values.
                Wire them to a GET /api/v1/config endpoint (backend to implement) or
                read from a frontend constants file (e.g. src/config.js):
                  EXPECTED_COLS: 12  (matches Transaction model field count)
                  MAX_FILE_SIZE: '50 MB'
                  ENGINE: 'Isolation Forest' or 'XGBoost v2' depending on model used */}
      <div className="grid grid-cols-3 divide-x divide-blue-500/10 border-t border-blue-500/20">
        {[
          { label: "Expected Cols" },
          { label: "Max File Size" },
          { label: "Engine" },
        ].map(({ label }) => (
          <div key={label} className="flex flex-col items-center py-3 gap-0.5">
            <span className="font-mono text-[9px] tracking-widest text-gray-600 uppercase">
              {label}
            </span>
            {/* @LOGIC-DEV: Replace '—' with the real value once backend config endpoint exists.
                            e.g. value={configData?.expectedCols ?? '—'} */}
            <span className="font-mono text-xs font-bold text-blue-300/30">
              —
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
