import { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { ImageGrid } from "./components/ImageGrid";
import { Lightbox } from "./components/Lightbox";
import { gasService } from "./services/gasService";
import { analyzeImage, imageToBase64 } from "./services/geminiService";
import { BatchSuccessResponse, ImageResult, QueueStatus } from "./types";
import { exportToExcel } from "./utils/excelExport";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, X } from "lucide-react";

export default function App() {
  const [status, setStatus] = useState<QueueStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentBatch, setCurrentBatch] = useState<BatchSuccessResponse | null>(
    null,
  );
  const [results, setResults] = useState<ImageResult[]>([]);
  const [history, setHistory] = useState<ImageResult[]>([]);
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    url: string;
    name: string;
  }>({
    isOpen: false,
    url: "",
    name: "",
  });

  // Initialize the queue
  const handleInit = async () => {
    try {
      setStatus("loading");
      setErrorMessage(null);
      await gasService.init();
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to initialize queue",
      );
      setStatus("error");
    }
  };

  // Reset the system
  const handleReset = async () => {
    if (
      !confirm(
        "Are you sure you want to reset the system? This will clear all progress.",
      )
    )
      return;
    try {
      setStatus("loading");
      setErrorMessage(null);
      await gasService.reset();
      setCurrentBatch(null);
      setResults([]);
      setHistory([]);
      setStatus("idle");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to reset system",
      );
      setStatus("error");
    }
  };

  // Fetch next batch and trigger AI analysis
  const handleNext = async () => {
    try {
      setStatus("loading");
      setErrorMessage(null);
      const batch = await gasService.next();

      if ("error" in batch) {
        throw new Error(batch.error || "Failed to fetch next batch");
      }

      if (batch.status === "done") {
        setCurrentBatch(null);
        setResults([]);
        setErrorMessage(batch.message);
        setStatus("ready");
        return;
      }

      setCurrentBatch(batch);

      // Initialize results for the new batch
      const initialResults: ImageResult[] = batch.images.map((img) => ({
        folderName: batch.folderName,
        image: img,
        aiResult: null,
        humanOverride: null,
        finalStatus: "UNKNOWN",
        status: "analyzing",
      }));

      setResults(initialResults);
      setStatus("ready");

      // Process images one by one with Gemini
      for (const img of batch.images) {
        try {
          let base64 = img.base64;
          if (!base64) {
            base64 = await imageToBase64(img.directDownloadUrl);
          }
          const analysis = await analyzeImage(
            base64,
            img.mimeType || "image/jpeg",
          );

          setResults((prev) =>
            prev.map((r) =>
              r.image.id === img.id
                ? {
                    ...r,
                    aiResult: analysis,
                    status: "completed",
                    finalStatus: analysis.lightsOn ? "ON" : "OFF",
                  }
                : r,
            ),
          );
        } catch (err) {
          console.error(`Error analyzing ${img.name}:`, err);
          setResults((prev) =>
            prev.map((r) =>
              r.image.id === img.id
                ? {
                    ...r,
                    status: "error",
                    error: err instanceof Error ? err.message : "Unknown error",
                  }
                : r,
            ),
          );
        }
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to fetch next batch",
      );
      setStatus("error");
    }
  };

  // Confirm AI result
  const handleConfirm = (id: string) => {
    setResults((prev) => {
      const updated = prev.map((r) => {
        if (r.image.id === id && r.aiResult) {
          const finalStatus: ImageResult["finalStatus"] = r.aiResult.lightsOn
            ? "ON"
            : "OFF";
          return {
            ...r,
            humanOverride: false,
            finalStatus,
          };
        }
        return r;
      });

      // Update history
      const confirmedItem = updated.find((r) => r.image.id === id);
      if (confirmedItem) {
        setHistory((h) => {
          const filtered = h.filter((item) => item.image.id !== id);
          return [...filtered, confirmedItem];
        });
      }

      return updated;
    });
  };

  // Override AI result
  const handleOverride = (id: string) => {
    setResults((prev) => {
      const updated = prev.map((r) => {
        if (r.image.id === id && r.aiResult) {
          const finalStatus: ImageResult["finalStatus"] = r.aiResult.lightsOn
            ? "OFF"
            : "ON";
          return {
            ...r,
            humanOverride: true,
            finalStatus,
          };
        }
        return r;
      });

      // Update history
      const overriddenItem = updated.find((r) => r.image.id === id);
      if (overriddenItem) {
        setHistory((h) => {
          const filtered = h.filter((item) => item.image.id !== id);
          return [...filtered, overriddenItem];
        });
      }

      return updated;
    });
  };

  const handleView = (url: string, name: string) => {
    setLightbox({ isOpen: true, url, name });
  };

  const handleExport = () => {
    exportToExcel(history);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 selection:bg-indigo-500/30">
      <Dashboard
        status={status}
        onInit={handleInit}
        onNext={handleNext}
        onReset={handleReset}
        onExport={handleExport}
        hasHistory={history.length > 0}
        folderName={currentBatch?.folderName}
        batchInfo={
          currentBatch
            ? {
                current: currentBatch.batchIndex,
                total: currentBatch.totalBatches,
              }
            : undefined
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-red-900/20 border border-red-900/30 rounded-xl flex items-center gap-3 text-red-400"
            >
              <div className="bg-red-900/40 p-2 rounded-lg">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="font-bold text-sm">System Error</p>
                <p className="text-xs opacity-80">{errorMessage}</p>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="ml-auto p-1 hover:bg-red-900/20 rounded-md transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}

          {status === "idle" ? (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="w-24 h-24 bg-zinc-900 rounded-3xl border border-zinc-800 flex items-center justify-center mb-8 shadow-2xl">
                <span className="text-4xl">⚡</span>
              </div>
              <h2 className="text-3xl font-bold mb-4">Ready to Analyze</h2>
              <p className="text-zinc-500 max-w-md mx-auto mb-8">
                Connect to the Google Drive queue to begin validating bus
                shelter lighting conditions with Gemini Vision AI.
              </p>
              <button
                onClick={handleInit}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20"
              >
                Initialize System
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold">Current Batch</h2>
                  <p className="text-zinc-500 text-sm">
                    {results.filter((r) => r.status === "completed").length} of{" "}
                    {results.length} images analyzed by AI
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-zinc-400">
                      Validated:{" "}
                      {
                        history.filter(
                          (h) => h.folderName === currentBatch?.folderName,
                        ).length
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-700"></span>
                    <span className="text-zinc-400">
                      Total Progress: {history.length}
                    </span>
                  </div>
                </div>
              </div>

              <ImageGrid
                results={results}
                onConfirm={handleConfirm}
                onOverride={handleOverride}
                onView={handleView}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Lightbox
        isOpen={lightbox.isOpen}
        onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
        imageUrl={lightbox.url}
        imageName={lightbox.name}
      />

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-zinc-900 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-600 text-xs">
          <p>© 2026 Eletromidia • AI Lighting Validation System</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-zinc-400 transition-colors">
              Documentation
            </a>
            <a href="#" className="hover:text-zinc-400 transition-colors">
              API Status
            </a>
            <a href="#" className="hover:text-zinc-400 transition-colors">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
