import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, AlertTriangle } from "lucide-react";
import { api } from "../../api/api.js";
import { usePipeline } from "../../context/PipelineContext.jsx";

export default function SearchPage() {
  const {
    shapeIds,
    selectedShapeId,
    setSelectedShapeId,
    embeddingsReady,
    setSearchResults,
    setLastSearchMeta,
  } = usePipeline();
  const [shapeIdInput, setShapeIdInput] = useState(selectedShapeId ?? "");
  const [limit, setLimit] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    setShapeIdInput(selectedShapeId ?? "");
  }, [selectedShapeId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!embeddingsReady) {
      setError("Generate embeddings before searching");
      return;
    }
    if (!shapeIdInput) {
      setError("Provide a shape ID to search against");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await api.search({ shape_id: shapeIdInput.trim(), limit });
      const matches = response?.matches?.map((entry, index) => ({
        id: entry[0],
        score: Number(entry[1]),
        rank: index + 1,
      })) ?? [];
      setSearchResults(matches);
      setLastSearchMeta({
        timestamp: new Date().toISOString(),
        requestedShape: response?.shape_id ?? shapeIdInput,
        total: matches.length,
      });
      setSelectedShapeId(response?.shape_id ?? shapeIdInput);
      setSuccessMessage(`Found ${matches.length} similar shapes`);
    } catch (err) {
      setError(err.message);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="pill">Step 3 · Search</p>
        <h2 className="text-3xl font-semibold text-white">Query the embedding space</h2>
        <p className="text-slate-300">
          Provide a shape identifier and optional limit to fetch the closest matches from the FAISS index.
        </p>
      </header>
      <motion.form
        onSubmit={handleSubmit}
        className="card-surface space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <label className="text-sm text-slate-300">Shape ID</label>
          <input
            type="text"
            value={shapeIdInput}
            onChange={(event) => setShapeIdInput(event.target.value)}
            placeholder="Select from recent uploads or paste an existing ID"
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-teal-300 focus:outline-none"
          />
        </div>
        {shapeIds.length > 0 && (
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Recent shape IDs</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {shapeIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setShapeIdInput(id);
                    setSelectedShapeId(id);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    id === selectedShapeId
                      ? "border-teal-300 bg-teal-300/10 text-teal-200"
                      : "border-white/10 text-slate-300 hover:border-white/30"
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm text-slate-300">Limit</label>
            <input
              type="number"
              min={1}
              max={50}
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-teal-300 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="glow-button w-full justify-center"
              disabled={loading || !embeddingsReady}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  Searching…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search size={16} />
                  Run similarity search
                </span>
              )}
            </button>
          </div>
        </div>
        {!embeddingsReady && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            <AlertTriangle size={16} />
            Generate embeddings before running a search.
          </div>
        )}
        {error && <p className="text-sm text-rose-300">{error}</p>}
        {successMessage && <p className="text-sm text-teal-200">{successMessage}</p>}
      </motion.form>
    </div>
  );
}
