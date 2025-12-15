import { motion } from "framer-motion";
import { Layers3, Activity, ArrowUpRight } from "lucide-react";
import { usePipeline } from "../../context/PipelineContext.jsx";

export default function ResultsPage() {
  const { searchResults, lastSearchMeta } = usePipeline();
  const hasResults = searchResults.length > 0;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="pill">Step 4 · Results</p>
        <h2 className="text-3xl font-semibold text-white">Visualize similarity responses</h2>
        <p className="text-slate-300">
          Each card represents a candidate returned by the FAISS search, sorted by distance score.
        </p>
      </header>
      {hasResults ? (
        <div className="space-y-6">
          <div className="card-surface flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Reference shape</p>
              <h3 className="text-2xl font-semibold text-white">{lastSearchMeta?.requestedShape}</h3>
            </div>
            <div className="text-right text-sm text-slate-400">
              <p>Matches: {lastSearchMeta?.total ?? searchResults.length}</p>
              <p>Queried at: {lastSearchMeta ? new Date(lastSearchMeta.timestamp).toLocaleTimeString() : "—"}</p>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {searchResults.map((result) => (
              <motion.div
                key={result.id}
                layout
                whileHover={{ translateY: -4 }}
                className="card-surface flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Rank #{result.rank}</p>
                    <h4 className="mt-2 text-xl font-semibold text-white">{result.id}</h4>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                    <Layers3 size={14} />
                    Candidate
                  </span>
                </div>
                <Metric label="Distance" value={result.score.toFixed(3)} />
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Confidence</p>
                  <div className="mt-2 h-2 rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-300 via-cyan-400 to-blue-500"
                      style={{ width: `${Math.max(5, 100 - result.score * 100)}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 text-sm text-teal-200"
                  onClick={() => navigator.clipboard?.writeText(result.id)}
                >
                  Copy shape ID
                  <ArrowUpRight size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-surface flex flex-col items-center gap-4 text-center"
        >
          <Activity className="text-slate-400" size={32} />
          <h3 className="text-2xl font-semibold text-white">No searches yet</h3>
          <p className="max-w-md text-sm text-slate-300">
            Run a search with a shape ID to see similarity matches with ranked distance scores and confidence meters.
          </p>
        </motion.div>
      )}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.4em] text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
