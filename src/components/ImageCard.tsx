import { Check, X, Loader2, AlertCircle, Eye } from "lucide-react";
import { ImageResult } from "../types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ImageCardProps {
  result: ImageResult;
  onConfirm: (id: string) => void;
  onOverride: (id: string) => void;
  onView: (url: string, name: string) => void;
}

export function ImageCard({
  result,
  onConfirm,
  onOverride,
  onView,
}: ImageCardProps) {
  const { image, aiResult, humanOverride, status, error, finalStatus } = result;
  const imageUrl = image.base64
    ? `data:${image.mimeType || "image/jpeg"};base64,${image.base64}`
    : image.directDownloadUrl || image.previewUrl;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col group transition-all hover:border-zinc-700 shadow-lg">
      {/* Image Preview */}
      <div className="relative aspect-video overflow-hidden bg-black">
        <img
          src={imageUrl}
          alt={image.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Overlay for status */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
          <button
            onClick={() => onView(imageUrl, image.name)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
          >
            <Eye size={14} />
            Inspect
          </button>
        </div>

        {/* Status Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {status === "analyzing" && (
            <div className="bg-indigo-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
              <Loader2 size={10} className="animate-spin" />
              Analyzing
            </div>
          )}
          {status === "error" && (
            <div className="bg-red-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
              <AlertCircle size={10} />
              Error
            </div>
          )}
          {status === "completed" && (
            <div
              className={cn(
                "backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                aiResult?.lightsOn ? "bg-emerald-600/90" : "bg-zinc-600/90",
              )}
            >
              AI: {aiResult?.lightsOn ? "ON" : "OFF"}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-3">
          <h4
            className="text-zinc-100 text-sm font-medium truncate mb-1"
            title={image.name}
          >
            {image.name}
          </h4>
          {aiResult && (
            <p className="text-zinc-500 text-xs line-clamp-2 italic">
              "{aiResult.explanation}"
            </p>
          )}
        </div>

        {/* AI Stats */}
        {aiResult && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-zinc-800/50 rounded-lg p-2 border border-zinc-800">
              <span className="block text-[10px] text-zinc-500 uppercase font-semibold mb-0.5">
                Confidence
              </span>
              <span
                className={cn(
                  "text-sm font-mono font-bold",
                  aiResult.confidence > 0.8
                    ? "text-emerald-400"
                    : aiResult.confidence > 0.5
                      ? "text-amber-400"
                      : "text-red-400",
                )}
              >
                {(aiResult.confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-zinc-800/50 rounded-lg p-2 border border-zinc-800">
              <span className="block text-[10px] text-zinc-500 uppercase font-semibold mb-0.5">
                Final Status
              </span>
              <span
                className={cn(
                  "text-sm font-bold",
                  finalStatus === "ON"
                    ? "text-emerald-400"
                    : finalStatus === "OFF"
                      ? "text-zinc-400"
                      : "text-zinc-600",
                )}
              >
                {finalStatus}
              </span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-2 bg-red-900/20 border border-red-900/30 rounded-lg">
            <p className="text-red-400 text-[10px] leading-tight">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <button
            disabled={status !== "completed"}
            onClick={() => onConfirm(image.id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
              humanOverride === false
                ? "bg-emerald-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          >
            <Check size={14} />
            Confirm
          </button>
          <button
            disabled={status !== "completed"}
            onClick={() => onOverride(image.id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
              humanOverride === true
                ? "bg-red-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          >
            <X size={14} />
            Override
          </button>
        </div>
      </div>
    </div>
  );
}
