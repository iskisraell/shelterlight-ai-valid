import { Play, RotateCcw, SkipForward, Download, Loader2 } from 'lucide-react';
import { QueueStatus } from '../types';

interface DashboardProps {
  status: QueueStatus;
  onInit: () => void;
  onNext: () => void;
  onReset: () => void;
  onExport: () => void;
  hasHistory: boolean;
  folderName?: string;
  batchInfo?: { current: number; total: number };
}

export function Dashboard({
  status,
  onInit,
  onNext,
  onReset,
  onExport,
  hasHistory,
  folderName,
  batchInfo
}: DashboardProps) {
  const isLoading = status === 'loading';

  return (
    <div className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-40 backdrop-blur-xl bg-zinc-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Info */}
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-emerald-500">ShelterLight</span>
              <span className="text-zinc-500 font-normal">AI Validator</span>
            </h1>
            {folderName && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                  {folderName}
                </span>
                {batchInfo && (
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">
                    Batch {batchInfo.current} of {batchInfo.total}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <button
              onClick={onInit}
              disabled={isLoading}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <Play size={16} className="text-emerald-500" />
              Initialize
            </button>
            
            <button
              onClick={onNext}
              disabled={isLoading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-indigo-500/20"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <SkipForward size={16} />}
              Next Batch
            </button>

            <div className="w-px h-8 bg-zinc-800 mx-1" />

            <button
              onClick={onExport}
              disabled={!hasHistory || isLoading}
              className="flex items-center gap-2 bg-zinc-100 hover:bg-white text-zinc-900 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <Download size={16} />
              Export .xlsx
            </button>

            <button
              onClick={onReset}
              disabled={isLoading}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-red-900/30 hover:text-red-400 text-zinc-400 px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50 border border-transparent hover:border-red-900/50"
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
