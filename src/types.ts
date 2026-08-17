export interface MaskPreset {
  id: string;
  name: string;
  category: 'spider' | 'hero' | 'cyber' | 'fantasy' | 'custom';
  description: string;
  imageUrl: string; // Data URL or SVG string or path
  author?: string;
  defaultCalibration?: Partial<CalibrationSettings>;
}

export interface CalibrationSettings {
  coverage: number;       // 90% - 160% (overall scale)
  maskWidth: number;      // 70% - 150% (horizontal stretch/shrink)
  maskHeight: number;     // 70% - 150% (vertical stretch/shrink)
  offsetX: number;        // -100px to +100px (horizontal shift)
  offsetY: number;        // -100px to +100px (vertical shift)
  rotation: number;       // -45° to +45° (manual fine rotation angle)
  opacity: number;        // 10% - 100%
  smoothing: number;      // 10% - 90% (EMA alpha parameter)
  showDebugShell: boolean;// Debug wireframe shell toggle (default: false)
  clipToFaceOval: boolean;// Clip mask edges to face boundary
  renderEngine: '3d-mesh' | 'contour-wrap' | 'flat-overlay';
  autoRemoveWhiteBg: boolean; // Auto key out white/light backgrounds from uploaded images
  whiteBgThreshold: number;  // RGB threshold for white removal (180 - 255)
  cutOutEyes: boolean;       // Cut out eye holes so user's real eyes show through
  blendMode: GlobalCompositeOperation; // Canvas blending mode (normal, multiply, overlay, screen)
  autoHeadFit: boolean;      // Automatic head size fitting software
  headSizePreset: 'slim' | 'standard' | 'broad' | 'auto'; // Head width scale preset
}

export interface ExpressionEstimate {
  primary: string;        // e.g., 'Neutral', 'Happy', 'Surprised (Open Jaw)'
  confidence: number;     // 0 - 100%
  blendshapes: { [key: string]: number };
}

export interface CameraState {
  isStreaming: boolean;
  isPaused: boolean;
  deviceId: string | null;
  devices: MediaDeviceInfo[];
  fps: number;
  faceTracked: boolean;
  numFacesDetected: number;
  error: string | null;
  mirror: boolean;
}

export type MultiFaceMode = 'same' | 'independent';

export interface FaceSlotConfig {
  id: number; // 0: Face 1, 1: Face 2, 2: Face 3, 3: Face 4
  label: string; // 'Face 1', 'Face 2', 'Face 3', 'Face 4'
  activeMask: MaskPreset | null;
  customMaskUrl: string | null;
  rawMaskImage: HTMLImageElement | null;
  processedCanvas: HTMLCanvasElement | HTMLImageElement | null;
  imageBounds: { x: number; y: number; w: number; h: number } | null;
  calibration: CalibrationSettings;
}

export interface SnapshotPhoto {
  id: string;
  dataUrl: string;
  timestamp: string;
  maskName: string;
  expression: string;
}

export type AppTheme = 'obsidian' | 'midnight' | 'ember' | 'cyberpunk';
