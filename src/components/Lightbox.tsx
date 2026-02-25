import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
}

export function Lightbox({ isOpen, onClose, imageUrl, imageName }: LightboxProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-8"
          onClick={onClose}
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-[#4E18FF] text-white/70 hover:text-white rounded-full transition-all shadow-soft"
          >
            <X size={24} />
          </button>
          
          <div className="relative max-w-full max-h-full flex flex-col items-center">
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={imageUrl}
              alt={imageName}
              className="max-w-full max-h-[85vh] object-contain rounded-[20px] shadow-soft-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-6 text-white text-center">
              <h3 className="text-lg font-semibold">{imageName}</h3>
              <p className="text-sm text-white/50 mt-1">Full Resolution View</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
