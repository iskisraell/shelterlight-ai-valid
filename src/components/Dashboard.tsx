import {
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Download,
  Loader2,
} from "lucide-react";
import { QueueStatus } from "../types";

interface DashboardProps {
  status: QueueStatus;
  onInit: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
  onExport: () => void;
  hasHistory: boolean;
  canPrevious: boolean;
  folderName?: string;
  batchInfo?: { current: number; total: number };
}

export function Dashboard({
  status,
  onInit,
  onPrevious,
  onNext,
  onReset,
  onExport,
  hasHistory,
  canPrevious,
  folderName,
  batchInfo,
}: DashboardProps) {
  const isLoading = status === "loading";

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-xl bg-white/95 shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-black flex items-center gap-2">
              <span className="text-[#FF4F00]">ShelterLight</span>
              <span className="text-gray-400 font-normal">AI Validator</span>
            </h1>
            {folderName && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium">
                  {folderName}
                </span>
                {batchInfo && (
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
                    Batch {batchInfo.current} of {batchInfo.total}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
            <button
              onClick={onInit}
              disabled={isLoading}
              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-black px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all disabled:opacity-50 shadow-soft hover:shadow-soft-md"
            >
              <Play size={16} className="text-[#FF4F00]" />
              Initialize
            </button>

            <button
              onClick={onPrevious}
              disabled={isLoading || !canPrevious}
              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-black px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all disabled:opacity-50 shadow-soft hover:shadow-soft-md"
            >
              <SkipBack size={16} className="text-[#4E18FF]" />
              Previous
            </button>

            <button
              onClick={onNext}
              disabled={isLoading}
              className="flex items-center gap-2 bg-[#FF4F00] hover:bg-[#E64700] text-black px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all disabled:opacity-50 shadow-glow-primary hover:shadow-soft-md"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <SkipForward size={16} />
              )}
              Next Batch
            </button>

            <div className="w-px h-8 bg-gray-200 mx-1" />

            <button
              onClick={onExport}
              disabled={!hasHistory || isLoading}
              className="flex items-center gap-2 bg-[#4E18FF] hover:bg-[#3D14DD] text-white px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all disabled:opacity-50 shadow-glow-purple hover:shadow-soft-md"
            >
              <Download size={16} />
              Export .xlsx
            </button>

            <button
              onClick={onReset}
              disabled={isLoading}
              className="flex items-center gap-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-500 px-5 py-2.5 rounded-[12px] text-sm font-semibold transition-all disabled:opacity-50 border border-gray-200 hover:border-red-200"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
