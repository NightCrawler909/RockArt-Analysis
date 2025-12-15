import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CloudUpload, Loader2 } from "lucide-react";
import { api } from "../../api/api.js";
import { usePipeline } from "../../context/PipelineContext.jsx";

export default function UploadPage() {
  const fileInputRef = useRef(null);
  const { setShapeIds, setSelectedShapeId, setEmbeddingsReady } = usePipeline();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Waiting for imagery");
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  const handleFiles = async (fileList) => {
    const file = fileList?.[0];
    if (!file) {
      setError("Select an image to start the pipeline");
      return;
    }

    setUploading(true);
    setError(null);
    setSummary(null);
    setProgress(15);
    setStatus(`Uploading ${file.name}`);

    try {
      const response = await api.uploadFile(file);
      setProgress(90);
      setStatus("Processing shapes…");
      setSummary({
        uploadId: response.upload_id,
        shapesInserted: response.shapes_inserted,
        shapeIds: response.shape_ids ?? [],
      });
      const incomingIds = response.shape_ids ?? [];
      setShapeIds(incomingIds);
      setEmbeddingsReady(false);
      if (incomingIds.length) {
        setSelectedShapeId(incomingIds[0]);
      }
      setProgress(100);
      setStatus("Upload complete");
    } catch (err) {
      setError(err.message);
      setStatus("Upload failed");
    } finally {
      setTimeout(() => setProgress(0), 700);
      setUploading(false);
    }
  };

  const onDrop = (event) => {
    event.preventDefault();
    if (event.dataTransfer?.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="pill">Step 1 · Upload</p>
        <h2 className="text-3xl font-semibold text-white">Ingest new field imagery</h2>
        <p className="text-slate-300">
          Upload raw captures to trigger preprocessing and segmentation before the embedding + search stages.
        </p>
      </header>
      <motion.div
        className={`card-surface border-dashed border-white/10 transition ${uploading ? "border-teal-300/40" : ""}`}
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <div className="flex flex-col items-center gap-4 text-center">
          {uploading ? <Loader2 className="animate-spin text-teal-300" size={36} /> : <CloudUpload size={40} className="text-teal-200" />}
          <div>
            <p className="text-xl font-semibold">Drop imagery here</p>
            <p className="text-sm text-slate-400">JPEG, PNG or TIFF · Max 200MB</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              className="glow-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              Select file
            </button>
            <button
              type="button"
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white/80"
              onClick={() => setSummary(null)}
              disabled={!summary}
            >
              Reset
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => handleFiles(event.target.files)}
            className="hidden"
          />
          <div className="mt-6 w-full space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>{status}</span>
              <span>{progress ? `${progress}%` : ""}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-300 via-cyan-400 to-blue-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
      </motion.div>
      {summary && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-surface">
          <h3 className="text-xl font-semibold text-white">Upload summary</h3>
          <dl className="mt-4 grid gap-4 text-sm text-slate-300 sm:grid-cols-3">
            <div>
              <dt className="text-slate-400">Upload ID</dt>
              <dd className="text-white">{summary.uploadId}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Shapes inserted</dt>
              <dd className="text-white">{summary.shapesInserted}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Preview</dt>
              <dd className="text-white">{summary.shapeIds.length ? summary.shapeIds[0] : "No shapes returned"}</dd>
            </div>
          </dl>
          {summary.shapeIds.length > 0 && (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Shape IDs</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {summary.shapeIds.map((id) => (
                  <span key={id} className="rounded-full border border-white/10 px-3 py-1 text-xs text-teal-200">
                    {id}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
