import React, { useEffect, useRef } from 'react';
import { Camera, Eye, Play, Pause, RefreshCw, Maximize2, ShieldCheck, Sparkles } from 'lucide-react';
import { CameraState, MaskPreset } from '../types';

interface StageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  cameraState: CameraState;
  activeMask: MaskPreset | null;
  hasCustomMask: boolean;
  countdown: number | null;
  showFlash: boolean;
  onStartCamera: () => void;
  onTogglePause: () => void;
  onResetCalibration: () => void;
  onTriggerSnapshot: () => void;
}

export const Stage: React.FC<StageProps> = ({
  videoRef,
  canvasRef,
  stageRef,
  cameraState,
  activeMask,
  hasCustomMask,
  countdown,
  showFlash,
  onStartCamera,
  onTogglePause,
  onResetCalibration,
  onTriggerSnapshot,
}) => {
  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      stageRef.current.requestFullscreen();
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[520px] md:h-[620px] lg:h-[680px] rounded-2xl overflow-hidden border border-[#2a3040] bg-[#050609] shadow-2xl flex items-center justify-center group select-none"
    >
      {/* Flash Effect on Snapshot */}
      {showFlash && (
        <div className="absolute inset-0 bg-white z-50 animate-ping opacity-90 pointer-events-none" />
      )}

      {/* Camera Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`absolute inset-0 w-full h-full object-cover transition-transform ${
          cameraState.mirror ? 'scale-x-[-1]' : ''
        } ${cameraState.isStreaming ? 'block' : 'hidden'}`}
      />

      {/* AR Mask Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none transition-transform ${
          cameraState.mirror ? 'scale-x-[-1]' : ''
        } ${cameraState.isStreaming ? 'block' : 'hidden'}`}
      />

      {/* HUD Chips Overlay */}
      {cameraState.isStreaming && (
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20 text-xs">
          {/* Tracking State & FPS */}
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-full backdrop-blur-md border font-semibold flex items-center gap-2 shadow-lg ${
                cameraState.faceTracked
                  ? 'bg-[#0b0d13]/80 text-[#62d7ae] border-[#62d7ae]/30'
                  : 'bg-[#0b0d13]/80 text-amber-400 border-amber-500/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  cameraState.faceTracked ? 'bg-[#62d7ae] animate-pulse' : 'bg-amber-400'
                }`}
              />
              {cameraState.isPaused
                ? 'Camera Paused'
                : cameraState.faceTracked
                ? cameraState.numFacesDetected > 1
                  ? `${cameraState.numFacesDetected} Faces Tracked`
                  : '1 Face Tracked'
                : 'Searching for Face'}
            </span>

            {cameraState.fps > 0 && (
              <span className="px-2.5 py-1.5 rounded-full bg-[#0b0d13]/80 text-[#98a1b3] border border-[#2a3040] font-mono">
                {cameraState.fps} FPS
              </span>
            )}
          </div>

          {/* Active Mask HUD Tag */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-[#0b0d13]/80 text-[#f5f7fb] border border-[#2a3040] font-medium flex items-center gap-1.5 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#ec4a61]" />
              {hasCustomMask ? 'Custom Upload Mask' : activeMask ? activeMask.name : 'No Mask Selected'}
            </span>

            <button
              onClick={toggleFullscreen}
              className="pointer-events-auto p-2 rounded-full bg-[#0b0d13]/80 text-[#98a1b3] hover:text-white border border-[#2a3040] hover:border-[#ec4a61] transition-all"
              title="Fullscreen Stage (F)"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Stage Controls Bar */}
      {cameraState.isStreaming && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#0b0d13]/90 backdrop-blur-xl border border-[#2a3040] shadow-2xl z-20">
          <button
            onClick={onTogglePause}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181c26] hover:bg-[#202532] text-xs font-semibold text-white border border-[#2a3040] transition-all"
          >
            {cameraState.isPaused ? <Play className="w-4 h-4 text-[#62d7ae]" /> : <Pause className="w-4 h-4 text-amber-400" />}
            <span>{cameraState.isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            onClick={onResetCalibration}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181c26] hover:bg-[#202532] text-xs font-semibold text-[#f5f7fb] border border-[#2a3040] transition-all"
            title="Reset Mask Fit & Position Calibration"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#ec4a61]" />
            <span>Reset Fit</span>
          </button>

          <div className="w-[1px] h-6 bg-[#2a3040]" />

          <button
            onClick={onTriggerSnapshot}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#ec4a61] hover:bg-[#ff7888] text-xs font-bold text-white shadow-lg shadow-[#ec4a61]/30 transition-all active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>Capture Snapshot</span>
          </button>
        </div>
      )}

      {/* Snapshot Countdown Overlay */}
      {countdown !== null && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center">
          <div className="text-center animate-bounce">
            <span className="text-8xl font-black text-white tracking-widest drop-shadow-[0_0_35px_rgba(236,74,97,0.8)]">
              {countdown}
            </span>
            <p className="text-sm font-bold text-[#ff7888] uppercase tracking-widest mt-2">Get Ready!</p>
          </div>
        </div>
      )}

      {/* Offline / Empty Start Camera Banner */}
      {!cameraState.isStreaming && (
        <div className="text-center max-w-md p-8 z-10 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#ec4a61]/20 to-[#ff7888]/20 border border-[#ec4a61]/40 flex items-center justify-center mb-6 shadow-xl shadow-[#ec4a61]/20">
            <Camera className="w-8 h-8 text-[#ec4a61]" />
          </div>

          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-3">
            Make your face<br />the canvas.
          </h2>

          <p className="text-sm text-[#98a1b3] mb-6 leading-relaxed">
            Select a Spider-Man mask or upload a custom transparent PNG. The mask is fitted seamlessly to live MediaPipe face landmarks in real time.
          </p>

          {cameraState.error && (
            <div className="w-full mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-left">
              {cameraState.error}
            </div>
          )}

          <button
            onClick={onStartCamera}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#ec4a61] hover:bg-[#ff7888] font-bold text-white shadow-xl shadow-[#ec4a61]/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
          >
            <Camera className="w-5 h-5" />
            <span>Start Camera</span>
          </button>
        </div>
      )}
    </div>
  );
};
