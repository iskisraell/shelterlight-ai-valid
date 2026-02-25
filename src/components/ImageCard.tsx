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
    <div className="bg-white border border-gray-100 rounded-[20px] overflow-hidden flex flex-col group transition-all hover:border-gray-200 shadow-soft hover:shadow-soft-md">
      <div className="relative aspect-video overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={image.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <button
            onClick={() => onView(imageUrl, image.name)}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors"
          >
            <Eye size={14} />
            Inspect
          </button>
        </div>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {status === "analyzing" && (
            <div className="bg-[#4E18FF]/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wider">
              <Loader2 size={10} className="animate-spin" />
              Analyzing
            </div>
          )}
          {status === "error" && (
            <div className="bg-red-500/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider">
              <AlertCircle size={10} />
              Error
            </div>
          )}
          {status === "completed" && (
            <div
              className={cn(
                "backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider",
                aiResult?.lightsOn ? "bg-[#3D7700]" : "bg-gray-500",
              )}
            >
              AI: {aiResult?.lightsOn ? "ON" : "OFF"}
            </div>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-4">
          <h4
            className="text-black text-sm font-semibold truncate mb-2"
            title={image.name}
          >
            {image.name}
          </h4>
          {aiResult && (
            <p className="text-gray-500 text-xs line-clamp-2 italic leading-relaxed">
              "{aiResult.explanation}"
            </p>
          )}
        </div>

        {aiResult && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-gray-50 rounded-[12px] p-3 border border-gray-100">
              <span className="block text-[10px] text-gray-400 uppercase font-bold mb-1 tracking-wide">
                Confidence
              </span>
              <span
                className={cn(
                  "text-base font-bold",
                  aiResult.confidence > 0.8
                    ? "text-[#3D7700]"
                    : aiResult.confidence > 0.5
                      ? "text-[#FECC14]"
                      : "text-red-500",
                )}
              >
                {(aiResult.confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-gray-50 rounded-[12px] p-3 border border-gray-100">
              <span className="block text-[10px] text-gray-400 uppercase font-bold mb-1 tracking-wide">
                Final Status
              </span>
              <span
                className={cn(
                  "text-base font-bold",
                  finalStatus === "ON"
                    ? "text-[#3D7700]"
                    : finalStatus === "OFF"
                      ? "text-gray-500"
                      : "text-gray-300",
                )}
              >
                {finalStatus}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-[12px]">
            <p className="text-red-500 text-[10px] leading-tight font-medium">{error}</p>
          </div>
        )}

        <div className="mt-auto flex gap-2">
          <button
            disabled={status !== "completed"}
            onClick={() => onConfirm(image.id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] text-xs font-bold transition-all",
              humanOverride === false
                ? "bg-[#3D7700] text-white shadow-soft"
                : "bg-gray-100 text-gray-500 hover:bg-[#3D7700] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          >
            <Check size={14} />
            Confirm
          </button>
          <button
            disabled={status !== "completed"}
            onClick={() => onOverride(image.id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] text-xs font-bold transition-all",
              humanOverride === true
                ? "bg-red-500 text-white shadow-soft"
                : "bg-gray-100 text-gray-500 hover:bg-red-500 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed",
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
