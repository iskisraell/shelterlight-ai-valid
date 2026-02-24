export interface DriveImage {
  id: string;
  name: string;
  previewUrl: string;
  directDownloadUrl: string;
}

export interface BatchResponse {
  folderName: string;
  folderId: string;
  batchIndex: number;
  totalBatches: number;
  images: DriveImage[];
}

export interface GeminiAnalysis {
  lightsOn: boolean;
  confidence: number;
  explanation: string;
}

export interface ImageResult {
  folderName: string;
  image: DriveImage;
  aiResult: GeminiAnalysis | null;
  humanOverride: boolean | null; // null = not reviewed, true = override (different from AI), false = confirm (same as AI)
  finalStatus: 'ON' | 'OFF' | 'UNKNOWN';
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  error?: string;
}

export type QueueStatus = 'idle' | 'loading' | 'ready' | 'error';
