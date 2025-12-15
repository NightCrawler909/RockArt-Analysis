import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./Landing.jsx";
import ModelFlow from "./ModelFlow.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import UploadPage from "./dashboard/UploadPage.jsx";
import EmbeddingsPage from "./dashboard/EmbeddingsPage.jsx";
import SearchPage from "./dashboard/SearchPage.jsx";
import ResultsPage from "./dashboard/ResultsPage.jsx";
import { PipelineProvider } from "../context/PipelineContext.jsx";

export default function App() {
  return (
    <PipelineProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/model-flow" element={<ModelFlow />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="upload" replace />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="embeddings" element={<EmbeddingsPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="results" element={<ResultsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PipelineProvider>
  );
}
