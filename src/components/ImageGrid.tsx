import { ImageResult } from '../types';
import { ImageCard } from './ImageCard';
import { motion } from "motion/react";

interface ImageGridProps {
  results: ImageResult[];
  onConfirm: (id: string) => void;
  onOverride: (id: string) => void;
  onView: (url: string, name: string) => void;
}

export function ImageGrid({ results, onConfirm, onOverride, onView }: ImageGridProps) {
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <div className="w-20 h-20 rounded-[20px] bg-gray-100 border border-gray-200 flex items-center justify-center mb-6 shadow-soft">
          <span className="text-3xl">📁</span>
        </div>
        <p className="text-lg font-semibold text-gray-500">No images in current batch</p>
        <p className="text-sm text-gray-400 mt-1">Fetch a batch to start the analysis</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {results.map((result, index) => (
        <motion.div
          key={result.image.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <ImageCard
            result={result}
            onConfirm={onConfirm}
            onOverride={onOverride}
            onView={onView}
          />
        </motion.div>
      ))}
    </div>
  );
}
