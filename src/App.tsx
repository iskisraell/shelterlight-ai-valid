import { useEffect, useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Dashboard } from "./components/Dashboard";
import { ImageGrid } from "./components/ImageGrid";
import { Lightbox } from "./components/Lightbox";
import { gasService } from "./services/gasService";
import { analyzeImage } from "./services/geminiService";
import { BatchSuccessResponse, ImageResult, QueueStatus } from "./types";
import { exportToExcel } from "./utils/excelExport";

const buildInitialResults = (batch: BatchSuccessResponse) =>
  batch.images.map((image) => ({
    folderName: batch.folderName,
    image,
    aiResult: null,
    humanOverride: null,
    finalStatus: "UNKNOWN" as const,
    status: "analyzing" as const,
  }));

const updateResultById = (
  results: ImageResult[],
  imageId: string,
  updater: (result: ImageResult) => ImageResult,
) =>
  results.map((result) =>
    result.image.id === imageId ? updater(result) : result,
  );

const upsertHistoryEntry = (history: ImageResult[], item: ImageResult) => [
  ...history.filter((entry) => entry.image.id !== item.image.id),
  item,
];

const resolveFinalStatus = (
  lightsOn: boolean,
  humanOverride: boolean,
): ImageResult["finalStatus"] => {
  if (!humanOverride) {
    return lightsOn ? "ON" : "OFF";
  }

  return lightsOn ? "OFF" : "ON";
};

export default function App() {
  const analysisRunRef = useRef(0);
  const [status, setStatus] = useState<QueueStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentBatch, setCurrentBatch] = useState<BatchSuccessResponse | null>(
    null,
  );
  const [results, setResults] = useState<ImageResult[]>([]);
  const [history, setHistory] = useState<ImageResult[]>([]);
  const [loadedBatches, setLoadedBatches] = useState<BatchSuccessResponse[]>(
    [],
  );
  const [batchCursor, setBatchCursor] = useState(-1);
  const [resultsByFolderId, setResultsByFolderId] = useState<
    Record<string, ImageResult[]>
  >({});
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    url: string;
    name: string;
  }>({
    isOpen: false,
    url: "",
    name: "",
  });

  const nextRunId = () => {
    analysisRunRef.current += 1;
    return analysisRunRef.current;
  };

  const isRunActive = (runId: number) => analysisRunRef.current === runId;
  const currentFolderId = currentBatch?.folderId;

  useEffect(() => {
    if (!currentFolderId) {
      return;
    }

    setResultsByFolderId((previous) => ({
      ...previous,
      [currentFolderId]: results,
    }));
  }, [currentFolderId, results]);

  const showCachedBatchAt = (targetIndex: number) => {
    const targetBatch = loadedBatches[targetIndex];
    if (!targetBatch) {
      return false;
    }

    nextRunId();
    setCurrentBatch(targetBatch);
    setResults(
      resultsByFolderId[targetBatch.folderId] ||
        buildInitialResults(targetBatch),
    );
    setBatchCursor(targetIndex);
    setStatus("ready");
    setErrorMessage(null);
    return true;
  };

  const handleInit = async () => {
    nextRunId();

    try {
      setStatus("loading");
      setErrorMessage(null);
      await gasService.init();
      setCurrentBatch(null);
      setResults([]);
      setLoadedBatches([]);
      setBatchCursor(-1);
      setResultsByFolderId({});
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to initialize queue",
      );
      setStatus("error");
    }
  };

  const handleReset = async () => {
    if (
      !confirm(
        "Are you sure you want to reset the system? This will clear all progress.",
      )
    ) {
      return;
    }

    nextRunId();

    try {
      setStatus("loading");
      setErrorMessage(null);
      await gasService.reset();
      setCurrentBatch(null);
      setResults([]);
      setHistory([]);
      setLoadedBatches([]);
      setBatchCursor(-1);
      setResultsByFolderId({});
      setStatus("idle");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to reset system",
      );
      setStatus("error");
    }
  };

  const handleNext = async () => {
    if (showCachedBatchAt(batchCursor + 1)) {
      return;
    }

    const runId = nextRunId();

    try {
      setStatus("loading");
      setErrorMessage(null);
      const batch = await gasService.next();

      if (!isRunActive(runId)) {
        return;
      }

      if ("error" in batch) {
        throw new Error(batch.error || "Failed to fetch next batch");
      }

      if (batch.status === "done") {
        setErrorMessage(batch.message);
        setStatus("ready");
        return;
      }

      setCurrentBatch(batch);
      const initialResults = buildInitialResults(batch);
      setResults(initialResults);
      setLoadedBatches((previous) => [...previous, batch]);
      setBatchCursor((previous) => previous + 1);
      setResultsByFolderId((previous) => ({
        ...previous,
        [batch.folderId]: initialResults,
      }));

      for (const image of batch.images) {
        if (!isRunActive(runId)) {
          return;
        }

        try {
          const base64 = image.base64;
          if (!base64) {
            throw new Error(
              "Image payload is missing base64 data from the API",
            );
          }

          const analysis = await analyzeImage(
            base64,
            image.mimeType || "image/jpeg",
          );

          if (!isRunActive(runId)) {
            return;
          }

          setResults((previous) =>
            updateResultById(previous, image.id, (result) => ({
              ...result,
              aiResult: analysis,
              status: "completed",
              finalStatus: analysis.lightsOn ? "ON" : "OFF",
            })),
          );
        } catch (analysisError) {
          if (!isRunActive(runId)) {
            return;
          }

          setResults((previous) =>
            updateResultById(previous, image.id, (result) => ({
              ...result,
              status: "error",
              error:
                analysisError instanceof Error
                  ? analysisError.message
                  : "Unknown error",
            })),
          );
        }
      }

      if (isRunActive(runId)) {
        setStatus("ready");
      }
    } catch (error) {
      if (!isRunActive(runId)) {
        return;
      }

      console.error(error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to fetch next batch",
      );
      setStatus("error");
    }
  };

  const handlePrevious = () => {
    showCachedBatchAt(batchCursor - 1);
  };

  const applyReview = (id: string, humanOverride: boolean) => {
    setResults((previous) => {
      const updated = updateResultById(previous, id, (result) => {
        if (!result.aiResult) {
          return result;
        }

        return {
          ...result,
          humanOverride,
          finalStatus: resolveFinalStatus(
            result.aiResult.lightsOn,
            humanOverride,
          ),
        };
      });

      const reviewedItem = updated.find((result) => result.image.id === id);
      if (reviewedItem) {
        setHistory((previousHistory) =>
          upsertHistoryEntry(previousHistory, reviewedItem),
        );
      }

      return updated;
    });
  };

  const handleConfirm = (id: string) => applyReview(id, false);

  const handleOverride = (id: string) => applyReview(id, true);

  const handleView = (url: string, name: string) => {
    setLightbox({ isOpen: true, url, name });
  };

  const handleExport = () => {
    exportToExcel(history);
  };

  return (
    <div className="min-h-screen bg-white text-black selection:bg-[#4E18FF]/20">
      <Dashboard
        status={status}
        onInit={handleInit}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onReset={handleReset}
        onExport={handleExport}
        hasHistory={history.length > 0}
        canPrevious={batchCursor > 0}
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
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-red-50 border border-red-200 rounded-[20px] flex items-center gap-3 text-red-600 shadow-soft"
            >
              <div className="bg-red-100 p-2 rounded-[12px]">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="font-bold text-sm">System Error</p>
                <p className="text-xs opacity-80">{errorMessage}</p>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="ml-auto p-1 hover:bg-red-100 rounded-[8px] transition-colors"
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
              <div className="w-24 h-24 bg-[#FF4F00] rounded-[20px] border border-[#E64700] flex items-center justify-center mb-8 shadow-glow-primary">
                <span className="text-4xl text-black">⚡</span>
              </div>
              <h2 className="text-3xl font-bold mb-4">Ready to Analyze</h2>
              <p className="text-gray-500 max-w-md mx-auto mb-8">
                Connect to the Google Drive queue to begin validating bus
                shelter lighting conditions with Gemini Vision AI.
              </p>
              <button
                onClick={handleInit}
                className="bg-[#FF4F00] hover:bg-[#E64700] text-black px-8 py-3 rounded-[12px] font-bold transition-all shadow-glow-primary"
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
                  <p className="text-gray-500 text-sm">
                    {
                      results.filter((result) => result.status === "completed")
                        .length
                    }{" "}
                    of {results.length} images analyzed by AI
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#3D7700]"></span>
                    <span className="text-gray-500">
                      Validated:{" "}
                      {
                        history.filter(
                          (entry) =>
                            entry.folderName === currentBatch?.folderName,
                        ).length
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#4E18FF]"></span>
                    <span className="text-gray-500">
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
        onClose={() =>
          setLightbox((previous) => ({ ...previous, isOpen: false }))
        }
        imageUrl={lightbox.url}
        imageName={lightbox.name}
      />

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 text-xs">
          <p>© 2026 Eletromidia • AI Lighting Validation System</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-black transition-colors">
              Documentation
            </a>
            <a href="#" className="hover:text-black transition-colors">
              API Status
            </a>
            <a href="#" className="hover:text-black transition-colors">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
