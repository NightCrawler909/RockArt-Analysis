import { createContext, useContext, useMemo, useState } from "react";

const PipelineContext = createContext(null);

export function PipelineProvider({ children }) {
  const [shapeIds, setShapeIds] = useState([]);
  const [selectedShapeId, setSelectedShapeId] = useState("");
  const [embeddingsReady, setEmbeddingsReady] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [lastSearchMeta, setLastSearchMeta] = useState(null);

  const value = useMemo(
    () => ({
      shapeIds,
      setShapeIds,
      selectedShapeId,
      setSelectedShapeId,
      embeddingsReady,
      setEmbeddingsReady,
      searchResults,
      setSearchResults,
      lastSearchMeta,
      setLastSearchMeta,
    }),
    [shapeIds, selectedShapeId, embeddingsReady, searchResults, lastSearchMeta]
  );

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>;
}

export function usePipeline() {
  const context = useContext(PipelineContext);
  if (!context) {
    throw new Error("usePipeline must be used within a PipelineProvider");
  }
  return context;
}
