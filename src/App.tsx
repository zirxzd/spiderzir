import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import confetti from 'canvas-confetti';

import {
  AppTheme,
  CalibrationSettings,
  CameraState,
  ExpressionEstimate,
  FaceSlotConfig,
  MaskPreset,
  MultiFaceMode,
  SnapshotPhoto,
} from './types';
import { MASK_PRESETS } from './utils/maskPresets';
import { classifyExpression, processMaskImageKeying, Point3D } from './utils/landmarkUtils';
import { renderFaceMask, renderFaceTag } from './utils/maskRenderer';
import { FaceTracker } from './utils/faceTracker';

import { Header } from './components/Header';
import { Stage } from './components/Stage';
import { MaskLibrary } from './components/MaskLibrary';
import { CalibrationPanel } from './components/CalibrationPanel';
import { ExpressionPanel } from './components/ExpressionPanel';
import { MultiFaceControl } from './components/MultiFaceControl';
import { PhotoBoothModal } from './components/PhotoBoothModal';
import { ObsGuideModal } from './components/ObsGuideModal';
import { CameraSettingsModal } from './components/CameraSettingsModal';
import { NativeAppsModal } from './components/NativeAppsModal';

const DEFAULT_CALIBRATION: CalibrationSettings = {
  coverage: 108,
  maskWidth: 100,
  maskHeight: 105,
  offsetX: 0,
  offsetY: -5,
  rotation: 0,
  opacity: 96,
  smoothing: 60,
  showDebugShell: false,
  clipToFaceOval: false,
  renderEngine: 'flat-overlay',
  autoRemoveWhiteBg: true,
  whiteBgThreshold: 235,
  cutOutEyes: false,
  blendMode: 'source-over',
  autoHeadFit: true,
  headSizePreset: 'auto',
};

const INITIAL_SLOTS: FaceSlotConfig[] = [0, 1, 2, 3].map(i => ({
  id: i,
  label: `Face ${i + 1}`,
  activeMask: MASK_PRESETS[0],
  customMaskUrl: null,
  rawMaskImage: null,
  processedCanvas: null,
  imageBounds: null,
  calibration: { ...DEFAULT_CALIBRATION },
}));

export default function App() {
  // DOM References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // MediaPipe & Animation State
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastFrameTimeMsRef = useRef<number>(0);
  const faceTrackerRef = useRef<FaceTracker>(new FaceTracker(4, 0.38, 1200));

  // App & Theme State
  const [theme, setTheme] = useState<AppTheme>('obsidian');

  // Multi-Face Tracking State
  const [multiFaceMode, setMultiFaceMode] = useState<MultiFaceMode>('same');
  const [selectedFaceIndex, setSelectedFaceIndex] = useState<number>(0);
  const [faceSlots, setFaceSlots] = useState<FaceSlotConfig[]>(INITIAL_SLOTS);

  // Camera & Tracking State
  const [cameraState, setCameraState] = useState<CameraState>({
    isStreaming: false,
    isPaused: false,
    deviceId: null,
    devices: [],
    fps: 0,
    faceTracked: false,
    numFacesDetected: 0,
    error: null,
    mirror: true,
  });

  // Expression Estimate
  const [expression, setExpression] = useState<ExpressionEstimate | null>(null);

  // Photo Booth Snapshots
  const [snapshots, setSnapshots] = useState<SnapshotPhoto[]>([]);
  const [isPhotoBoothOpen, setIsPhotoBoothOpen] = useState(false);
  const [isObsGuideOpen, setIsObsGuideOpen] = useState(false);
  const [isDeviceSettingsOpen, setIsDeviceSettingsOpen] = useState(false);
  const [isNativeAppsOpen, setIsNativeAppsOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showFlash, setShowFlash] = useState(false);

  // FPS calculation
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(performance.now());

  // Helper to load & key image for a slot
  const loadMaskForSlot = useCallback((
    slotIndex: number,
    url: string,
    preset: MaskPreset | null,
    customUrl: string | null
  ) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const slotCal = faceSlots[slotIndex]?.calibration || DEFAULT_CALIBRATION;
      const { canvas, bounds } = processMaskImageKeying(
        img,
        slotCal.autoRemoveWhiteBg,
        slotCal.whiteBgThreshold
      );

      setFaceSlots(prevSlots =>
        prevSlots.map((slot, idx) => {
          if (multiFaceMode === 'same' || idx === slotIndex) {
            return {
              ...slot,
              activeMask: preset,
              customMaskUrl: customUrl,
              rawMaskImage: img,
              processedCanvas: canvas,
              imageBounds: bounds,
            };
          }
          return slot;
        })
      );
    };

    img.onerror = () => {
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        const slotCal = faceSlots[slotIndex]?.calibration || DEFAULT_CALIBRATION;
        const { canvas, bounds } = processMaskImageKeying(
          fallbackImg,
          slotCal.autoRemoveWhiteBg,
          slotCal.whiteBgThreshold
        );

        setFaceSlots(prevSlots =>
          prevSlots.map((slot, idx) => {
            if (multiFaceMode === 'same' || idx === slotIndex) {
              return {
                ...slot,
                activeMask: preset,
                customMaskUrl: customUrl,
                rawMaskImage: fallbackImg,
                processedCanvas: canvas,
                imageBounds: bounds,
              };
            }
            return slot;
          })
        );
      };
      fallbackImg.src = url;
    };

    img.src = url;
  }, [faceSlots, multiFaceMode]);

  // Load default mask on initial mount
  useEffect(() => {
    if (!faceSlots[0].processedCanvas) {
      loadMaskForSlot(0, MASK_PRESETS[0].imageUrl, MASK_PRESETS[0], null);
    }
  }, [faceSlots, loadMaskForSlot]);

  // Handle Preset Selection
  const handleSelectPreset = (preset: MaskPreset) => {
    const defaultCal = preset.defaultCalibration
      ? { ...DEFAULT_CALIBRATION, ...preset.defaultCalibration }
      : DEFAULT_CALIBRATION;

    if (multiFaceMode === 'same') {
      setFaceSlots(prevSlots =>
        prevSlots.map(slot => ({
          ...slot,
          calibration: { ...defaultCal },
        }))
      );
      loadMaskForSlot(0, preset.imageUrl, preset, null);
    } else {
      setFaceSlots(prevSlots =>
        prevSlots.map((slot, idx) => {
          if (idx === selectedFaceIndex) {
            return {
              ...slot,
              calibration: { ...defaultCal },
            };
          }
          return slot;
        })
      );
      loadMaskForSlot(selectedFaceIndex, preset.imageUrl, preset, null);
    }
  };

  // Handle Custom Upload
  const handleUploadCustomMask = (dataUrl: string, img: HTMLImageElement) => {
    const slotCal = faceSlots[selectedFaceIndex]?.calibration || DEFAULT_CALIBRATION;
    const { canvas, bounds } = processMaskImageKeying(
      img,
      slotCal.autoRemoveWhiteBg,
      slotCal.whiteBgThreshold
    );

    setFaceSlots(prevSlots =>
      prevSlots.map((slot, idx) => {
        if (multiFaceMode === 'same' || idx === selectedFaceIndex) {
          return {
            ...slot,
            activeMask: null,
            customMaskUrl: dataUrl,
            rawMaskImage: img,
            processedCanvas: canvas,
            imageBounds: bounds,
          };
        }
        return slot;
      })
    );
  };

  // Clear Custom Upload
  const handleClearCustomMask = () => {
    handleSelectPreset(MASK_PRESETS[0]);
  };

  // Calibration Change Handler
  const handleCalibrationChange = (key: keyof CalibrationSettings, value: number | boolean | string) => {
    setFaceSlots(prevSlots =>
      prevSlots.map((slot, idx) => {
        if (multiFaceMode === 'same' || idx === selectedFaceIndex) {
          const newCal = { ...slot.calibration, [key]: value };
          let newCanvas = slot.processedCanvas;
          let newBounds = slot.imageBounds;

          if (
            (key === 'autoRemoveWhiteBg' || key === 'whiteBgThreshold') &&
            slot.rawMaskImage
          ) {
            const autoRemove = key === 'autoRemoveWhiteBg' ? (value as boolean) : slot.calibration.autoRemoveWhiteBg;
            const threshold = key === 'whiteBgThreshold' ? (value as number) : slot.calibration.whiteBgThreshold;
            const processed = processMaskImageKeying(slot.rawMaskImage, autoRemove, threshold);
            newCanvas = processed.canvas;
            newBounds = processed.bounds;
          }

          return {
            ...slot,
            processedCanvas: newCanvas,
            imageBounds: newBounds,
            calibration: newCal,
          };
        }
        return slot;
      })
    );
  };

  // Reset Calibration
  const handleResetCalibration = () => {
    setFaceSlots(prevSlots =>
      prevSlots.map((slot, idx) => {
        if (multiFaceMode === 'same' || idx === selectedFaceIndex) {
          const resetCal = slot.activeMask?.defaultCalibration
            ? { ...DEFAULT_CALIBRATION, ...slot.activeMask.defaultCalibration }
            : DEFAULT_CALIBRATION;
          return {
            ...slot,
            calibration: resetCal,
          };
        }
        return slot;
      })
    );
  };

  // Copy Face Mask from one slot to all other slots
  const handleApplyToAllFaces = (fromIndex: number) => {
    const sourceSlot = faceSlots[fromIndex];
    if (!sourceSlot) return;

    setFaceSlots(prevSlots =>
      prevSlots.map(slot => ({
        ...slot,
        activeMask: sourceSlot.activeMask,
        customMaskUrl: sourceSlot.customMaskUrl,
        rawMaskImage: sourceSlot.rawMaskImage,
        processedCanvas: sourceSlot.processedCanvas,
        imageBounds: sourceSlot.imageBounds,
        calibration: { ...sourceSlot.calibration },
      }))
    );
  };

  // Handle Resize Canvas
  const updateCanvasDimensions = useCallback(() => {
    if (!stageRef.current || !canvasRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const canvas = canvasRef.current;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('resize', updateCanvasDimensions);
    return () => window.removeEventListener('resize', updateCanvasDimensions);
  }, [updateCanvasDimensions]);

  // Start MediaPipe Landmarker and Camera Stream
  const startCamera = async (overrideDeviceId?: string) => {
    setCameraState(prev => ({ ...prev, error: null }));

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported in this browser environment.');
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(d => d.kind === 'videoinput');

      const targetDeviceId = overrideDeviceId || cameraState.deviceId || videoDevices[0]?.deviceId;

      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          deviceId: targetDeviceId ? { exact: targetDeviceId } : undefined,
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      mediaStreamRef.current = stream;

      // Initialize MediaPipe Vision Tasks (Up to 4 faces)
      if (!landmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        try {
          landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task',
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            numFaces: 4,
            outputFaceBlendshapes: true,
          });
        } catch (gpuError) {
          console.warn('GPU delegate init failed, falling back to CPU delegate:', gpuError);
          landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task',
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numFaces: 4,
            outputFaceBlendshapes: true,
          });
        }
      }

      setCameraState(prev => ({
        ...prev,
        isStreaming: true,
        isPaused: false,
        deviceId: targetDeviceId || null,
        devices: videoDevices,
      }));

      updateCanvasDimensions();
    } catch (err: any) {
      console.error('Camera/MediaPipe error:', err);
      setCameraState(prev => ({
        ...prev,
        isStreaming: false,
        error:
          err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Please allow camera access in browser settings.'
            : err.message || 'Could not start camera or face tracking model.',
      }));
    }
  };

  // Main Render Loop
  useEffect(() => {
    const renderLoop = () => {
      rafIdRef.current = requestAnimationFrame(renderLoop);

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const landmarker = landmarkerRef.current;

      if (!video || !canvas || !landmarker || cameraState.isPaused || !cameraState.isStreaming) {
        return;
      }

      if (video.readyState < 2 || video.currentTime === lastVideoTimeRef.current) {
        return;
      }

      lastVideoTimeRef.current = video.currentTime;

      // FPS tracking
      frameCountRef.current++;
      const now = performance.now();
      if (now - lastFpsTimeRef.current >= 1000) {
        setCameraState(prev => ({ ...prev, fps: frameCountRef.current }));
        frameCountRef.current = 0;
        lastFpsTimeRef.current = now;
      }

      const rect = stageRef.current?.getBoundingClientRect() || { width: 640, height: 480 };
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Detect landmarks for current video frame safely
      let results: any = null;
      try {
        let frameTimeMs = Math.round(performance.now());
        if (frameTimeMs <= lastFrameTimeMsRef.current) {
          frameTimeMs = lastFrameTimeMsRef.current + 1;
        }
        lastFrameTimeMsRef.current = frameTimeMs;
        results = landmarker.detectForVideo(video, frameTimeMs);
      } catch (detectErr) {
        console.warn('MediaPipe detect frame skipped:', detectErr);
      }

      const rawFaces = results?.faceLandmarks || [];
      const detectedCount = rawFaces.length;

      ctx.clearRect(0, 0, rect.width, rect.height);

      if (detectedCount === 0) {
        setCameraState(prev => ({ ...prev, faceTracked: false, numFacesDetected: 0 }));
        setExpression(null);
        return;
      }

      setCameraState(prev => ({
        ...prev,
        faceTracked: true,
        numFacesDetected: detectedCount,
      }));

      // Persistent spatial face tracking across frames
      const activeSmoothing = faceSlots[selectedFaceIndex]?.calibration.smoothing || 60;
      const matchedFaces = faceTrackerRef.current.trackFaces(
        rawFaces as Point3D[][],
        performance.now(),
        activeSmoothing
      );

      // Blendshapes for active target face
      const matchedForSelected = matchedFaces.find(m => m.slotIndex === selectedFaceIndex);
      let activeFaceBlendshapes = null;
      if (matchedForSelected) {
        const rawIndexInFrame = rawFaces.findIndex(r => r === matchedForSelected.rawLandmarks);
        if (rawIndexInFrame !== -1) {
          activeFaceBlendshapes = results?.faceBlendshapes?.[rawIndexInFrame]?.categories;
        }
      }
      if (!activeFaceBlendshapes) {
        activeFaceBlendshapes = results?.faceBlendshapes?.[0]?.categories;
      }

      if (activeFaceBlendshapes) {
        const est = classifyExpression(activeFaceBlendshapes);
        setExpression(est);
      }

      // Render mask for each persistently tracked face slot
      for (const matched of matchedFaces) {
        const faceSlotIndex = matched.slotIndex;
        const smoothed = matched.smoothedLandmarks;
        if (!smoothed || smoothed.length === 0) continue;

        // Slot config for this persistent face index (Face 1 = 0, Face 2 = 1, etc.)
        const slot = multiFaceMode === 'same' ? faceSlots[0] : (faceSlots[faceSlotIndex] || faceSlots[0]);

        if (slot.processedCanvas) {
          renderFaceMask(
            ctx,
            smoothed,
            rect.width,
            rect.height,
            slot.processedCanvas,
            slot.imageBounds,
            slot.calibration
          );
        }

        // Draw floating HUD tag if multi-face active
        if (detectedCount > 1 || multiFaceMode === 'independent' || slot.calibration.showDebugShell) {
          renderFaceTag(ctx, smoothed, rect.width, rect.height, `FACE ${faceSlotIndex + 1}`);
        }
      }
    };

    if (cameraState.isStreaming) {
      rafIdRef.current = requestAnimationFrame(renderLoop);
    }

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [cameraState.isStreaming, cameraState.isPaused, faceSlots, multiFaceMode, selectedFaceIndex]);

  // Toggle Pause/Resume
  const handleTogglePause = () => {
    setCameraState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };

  // Capture Snapshot Photo
  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current || !stageRef.current) return;

    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 250);

    const rect = stageRef.current.getBoundingClientRect();
    const shotCanvas = document.createElement('canvas');
    shotCanvas.width = rect.width;
    shotCanvas.height = rect.height;
    const ctx = shotCanvas.getContext('2d');

    if (!ctx) return;

    // Draw video stream (handling mirror)
    ctx.save();
    if (cameraState.mirror) {
      ctx.translate(shotCanvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoRef.current, 0, 0, shotCanvas.width, shotCanvas.height);
    ctx.restore();

    // Draw AR mask canvas overlay
    ctx.save();
    if (cameraState.mirror) {
      ctx.translate(shotCanvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(canvasRef.current, 0, 0, shotCanvas.width, shotCanvas.height);
    ctx.restore();

    // Optional Watermark
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 4;
    ctx.fillText('Spiderzir AR Studio', 18, shotCanvas.height - 18);

    const activeSlot = faceSlots[selectedFaceIndex] || faceSlots[0];
    const dataUrl = shotCanvas.toDataURL('image/png');
    const newSnapshot: SnapshotPhoto = {
      id: Date.now().toString(),
      dataUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      maskName: activeSlot.customMaskUrl
        ? 'Custom Mask'
        : activeSlot.activeMask?.name || 'AR Mask',
      expression: expression?.primary || 'Tracked',
    };

    setSnapshots(prev => [newSnapshot, ...prev]);

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#ec4a61', '#ff7888', '#62d7ae', '#ffffff'],
    });
  };

  // Snapshot with 3-second countdown
  const triggerSnapshotWithCountdown = () => {
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          takeSnapshot();
          return null;
        }
        return prev - 1;
      });
    }, 900);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === 'KeyP' || e.code === 'Space') {
        e.preventDefault();
        handleTogglePause();
      } else if (e.code === 'KeyC' || e.code === 'KeyS') {
        e.preventDefault();
        triggerSnapshotWithCountdown();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        if (stageRef.current) {
          if (document.fullscreenElement) document.exitFullscreen();
          else stageRef.current.requestFullscreen();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dynamic Theme Background Styling
  const getThemeBackground = () => {
    switch (theme) {
      case 'midnight':
        return 'linear-gradient(125deg, #0c0d19 15%, #14152a 60%, #0d0f1e)';
      case 'ember':
        return 'linear-gradient(125deg, #120b0c 15%, #291317 60%, #170b0e)';
      case 'cyberpunk':
        return 'linear-gradient(125deg, #021526 15%, #03203c 60%, #021020)';
      case 'obsidian':
      default:
        return 'linear-gradient(125deg, #090b10 15%, #11131a 60%, #0c0f15)';
    }
  };

  const currentSlot = faceSlots[selectedFaceIndex] || faceSlots[0];

  return (
    <div
      className="min-h-screen text-[#f5f7fb] flex flex-col transition-colors duration-500"
      style={{ background: getThemeBackground() }}
    >
      {/* Header */}
      <Header
        cameraState={cameraState}
        activeTheme={theme}
        onThemeChange={setTheme}
        onOpenObsGuide={() => setIsObsGuideOpen(true)}
        onOpenPhotoBooth={() => setIsPhotoBoothOpen(true)}
        onOpenDeviceSettings={() => setIsDeviceSettingsOpen(true)}
        onOpenNativeApps={() => setIsNativeAppsOpen(true)}
        onStartCamera={() => startCamera()}
      />

      {/* Main Studio Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Stage Canvas View (Left/Top) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <Stage
              videoRef={videoRef}
              canvasRef={canvasRef}
              stageRef={stageRef}
              cameraState={cameraState}
              activeMask={currentSlot.activeMask}
              hasCustomMask={!!currentSlot.customMaskUrl}
              countdown={countdown}
              showFlash={showFlash}
              onStartCamera={() => startCamera()}
              onTogglePause={handleTogglePause}
              onResetCalibration={handleResetCalibration}
              onTriggerSnapshot={triggerSnapshotWithCountdown}
            />

            {/* Quick Tips Footer Banner */}
            <div className="p-3.5 rounded-2xl bg-[#12151d] border border-[#2a3040] text-xs text-[#98a1b3] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#181c26] text-white font-mono text-[10px] border border-[#2a3040]">
                  Keyboard Shortcuts
                </span>
                <span>
                  <strong className="text-white">Space / P</strong> Pause • <strong className="text-white">C / S</strong> Photo • <strong className="text-white">F</strong> Fullscreen
                </span>
              </div>

              <span className="text-[11px] text-[#98a1b3]/80">
                Mirroring: {cameraState.mirror ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>

          {/* Right Controls Panels Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* 0. Multi-Face Tracking Control */}
            <MultiFaceControl
              numFacesDetected={cameraState.numFacesDetected}
              multiFaceMode={multiFaceMode}
              selectedFaceIndex={selectedFaceIndex}
              faceSlots={faceSlots}
              onModeChange={setMultiFaceMode}
              onSelectFaceSlot={setSelectedFaceIndex}
              onApplyToAllFaces={handleApplyToAllFaces}
            />

            {/* 1. Mask Library */}
            <MaskLibrary
              activeMask={currentSlot.activeMask}
              customMaskUrl={currentSlot.customMaskUrl}
              targetFaceLabel={multiFaceMode === 'independent' ? `Face ${selectedFaceIndex + 1}` : 'All Faces'}
              onSelectPreset={handleSelectPreset}
              onUploadCustomMask={handleUploadCustomMask}
              onClearCustomMask={handleClearCustomMask}
            />

            {/* 2. Fit & Alignment Calibration */}
            <CalibrationPanel
              calibration={currentSlot.calibration}
              targetFaceLabel={multiFaceMode === 'independent' ? `Face ${selectedFaceIndex + 1}` : 'All Faces'}
              onChange={handleCalibrationChange}
              onReset={handleResetCalibration}
            />

            {/* 3. Expression Estimate */}
            <ExpressionPanel expression={expression} />
          </div>
        </div>
      </main>

      {/* Modals */}
      <PhotoBoothModal
        isOpen={isPhotoBoothOpen}
        snapshots={snapshots}
        onClose={() => setIsPhotoBoothOpen(false)}
        onTakeSnapshot={triggerSnapshotWithCountdown}
        onDeleteSnapshot={(id) => setSnapshots(prev => prev.filter(s => s.id !== id))}
      />

      <ObsGuideModal
        isOpen={isObsGuideOpen}
        onClose={() => setIsObsGuideOpen(false)}
      />

      <CameraSettingsModal
        isOpen={isDeviceSettingsOpen}
        cameraState={cameraState}
        onClose={() => setIsDeviceSettingsOpen(false)}
        onSelectDevice={(id) => startCamera(id)}
        onToggleMirror={() => setCameraState(prev => ({ ...prev, mirror: !prev.mirror }))}
      />

      <NativeAppsModal
        isOpen={isNativeAppsOpen}
        onClose={() => setIsNativeAppsOpen(false)}
      />
    </div>
  );
}
