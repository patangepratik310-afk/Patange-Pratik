export interface ProcessedImageResult {
  sketchUrl: string;
  originalUrl: string;
}

export enum ProcessingState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface SketchSettings {
  blurIntensity: number; // Corresponds to ksize in OpenCV
  contrast: number; // Extra polish not in original python but good for UX
}