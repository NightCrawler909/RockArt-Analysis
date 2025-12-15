import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Database, Loader2, Cpu } from "lucide-react";
import { api } from "../../api/api.js";
import { usePipeline } from "../../context/PipelineContext.jsx";

export default function EmbeddingsPage() {
  const { embeddingsReady, setEmbeddingsReady, shapeIds } = usePipeline();
  const [embeddingMessage, setEmbeddingMessage] = useState(null);
  const [trainingMessage, setTrainingMessage] = useState(null);
  const [embeddingLoading, setEmbeddingLoading] = useState(false);
  const [trainingLoading, setTrainingLoading] = useState(false);

  const handleGenerateEmbeddings = async () => {
    setEmbeddingLoading(true);
    setEmbeddingMessage(null);
    try {
      await api.generateEmbeddings();
      setEmbeddingsReady(true);
      setEmbeddingMessage("FAISS index rebuilt from latest embeddings");
    } catch (err) {
      setEmbeddingMessage(err.message);
    } finally {
      setEmbeddingLoading(false);
    }
  };

  const handleTrainClassifier = async () => {
    setTrainingLoading(true);
    setTrainingMessage(null);
    try {
      const response = await api.trainClassifier();
      const classes = response?.classes?.length ?? 0;
      setTrainingMessage(`Classifier ${response?.model_id} trained with ${classes} classes`);
    } catch (err) {
      setTrainingMessage(err.message);
    } finally {
      setTrainingLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="pill">Step 2 · Embeddings</p>
        <h2 className="text-3xl font-semibold text-white">Generate embeddings + refresh models</h2>
        <p className="text-slate-300">
          Rebuild the FAISS index once new shapes exist, then (optionally) retrain the classifier on freshly labeled
          embeddings.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div whileHover={{ translateY: -2 }} className="card-surface">
          <div className="flex items-center gap-3">
            <Sparkles className="text-teal-300" />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Embeddings</p>
              <h3 className="text-xl font-semibold text-white">Refresh FAISS index</h3>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-300">
            Builds the similarity index from all shapes that already have an embedding stored in SQLite.
          </p>
          <button
            type="button"
            className="glow-button mt-6"
            onClick={handleGenerateEmbeddings}
            disabled={embeddingLoading || !shapeIds.length}
          >
            {embeddingLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="animate-spin" size={16} />
                Generating…
              </span>
            ) : (
              "Generate embeddings"
            )}
          </button>
          <StatusBadge
            label={embeddingsReady ? "Embeddings ready" : "Waiting for refresh"}
            ready={embeddingsReady}
          />
          {embeddingMessage && <p className="mt-4 text-sm text-slate-300">{embeddingMessage}</p>}
        </motion.div>
        <motion.div whileHover={{ translateY: -2 }} className="card-surface">
          <div className="flex items-center gap-3">
            <Cpu className="text-blue-300" />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Classifier</p>
              <h3 className="text-xl font-semibold text-white">Train from labeled shapes</h3>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-300">
            Pulls labeled embeddings, trains the lightweight classifier, and persists the label map alongside metrics.
          </p>
          <button
            type="button"
            className="glow-button mt-6"
            onClick={handleTrainClassifier}
            disabled={trainingLoading}
          >
            {trainingLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="animate-spin" size={16} />
                Training…
              </span>
            ) : (
              "Train classifier"
            )}
          </button>
          {trainingMessage && <p className="mt-4 text-sm text-slate-300">{trainingMessage}</p>}
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card-surface">
        <div className="flex flex-wrap items-center gap-4">
          <Database className="text-slate-300" />
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500">System status</p>
            <h4 className="text-lg font-semibold text-white">
              {shapeIds.length ? `${shapeIds.length} shapes ready for embedding` : "Upload imagery to populate the queue"}
            </h4>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatusBadge({ label, ready }) {
  return (
    <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
      <span className={`h-2 w-2 rounded-full ${ready ? "bg-teal-300" : "bg-amber-300"}`} />
      <span className={ready ? "text-teal-200" : "text-amber-200"}>{label}</span>
    </div>
  );
}
