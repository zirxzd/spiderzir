import React from 'react';
import { Camera, Monitor, Video, Sparkles, Image as ImageIcon, Volume2, Moon, Sun, Flame, Terminal, Smartphone, Download } from 'lucide-react';
import { AppTheme, CameraState } from '../types';

interface HeaderProps {
  cameraState: CameraState;
  activeTheme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  onOpenObsGuide: () => void;
  onOpenPhotoBooth: () => void;
  onOpenDeviceSettings: () => void;
  onOpenNativeApps: () => void;
  onStartCamera: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cameraState,
  activeTheme,
  onThemeChange,
  onOpenObsGuide,
  onOpenPhotoBooth,
  onOpenDeviceSettings,
  onOpenNativeApps,
  onStartCamera,
}) => {
  return (
    <header className="h-16 flex items-center justify-between border-b border-[#2a3040]/70 px-4 md:px-8 bg-[#090b10]/90 backdrop-blur-md sticky top-0 z-40">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff2a4b] via-[#ec4a61] to-[#ff7888] p-[1px] shadow-lg shadow-[#ec4a61]/30 flex items-center justify-center">
          <div className="w-full h-full bg-[#12151d] rounded-[11px] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#ec4a61]" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-white">Spiderzir</h1>
            <span className="px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider rounded-full bg-[#ec4a61]/15 text-[#ff7888] border border-[#ec4a61]/30">
              Live AR Studio
            </span>
          </div>
          <p className="text-xs text-[#98a1b3] hidden sm:block">Face Mesh & AR Mask Creator Tool</p>
        </div>
      </div>

      {/* Center Actions / Status */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Camera Live Status Badge */}
        <button
          onClick={cameraState.isStreaming ? onOpenDeviceSettings : onStartCamera}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            cameraState.isStreaming
              ? 'bg-[#62d7ae]/10 text-[#62d7ae] border-[#62d7ae]/30 hover:bg-[#62d7ae]/20'
              : 'bg-[#181c26] text-[#98a1b3] border-[#2a3040] hover:border-[#ec4a61]'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${cameraState.isStreaming ? 'bg-[#62d7ae] animate-pulse' : 'bg-red-500'}`} />
          <span>{cameraState.isStreaming ? (cameraState.isPaused ? 'Camera Paused' : 'Camera Live') : 'Camera Offline'}</span>
        </button>

        {/* Native Apps (.EXE / .APK / .DMG) Button */}
        <button
          onClick={onOpenNativeApps}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181c26] text-xs font-semibold text-[#f5f7fb] border border-[#2a3040] hover:border-[#ec4a61] transition-all"
          title="Install or Build Native Apps (.EXE, .APK, .DMG)"
        >
          <Download className="w-4 h-4 text-[#62d7ae]" />
          <span className="hidden lg:inline">.EXE / .APK / .DMG Apps</span>
        </button>

        {/* OBS & Zoom Studio Guide Button */}
        <button
          onClick={onOpenObsGuide}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181c26] text-xs font-semibold text-[#f5f7fb] border border-[#2a3040] hover:border-[#ec4a61] transition-all"
          title="OBS Studio & Zoom Setup Guide"
        >
          <Monitor className="w-4 h-4 text-[#ec4a61]" />
          <span className="hidden md:inline">OBS / Zoom Setup</span>
        </button>

        {/* Photo Snapshot Gallery Button */}
        <button
          onClick={onOpenPhotoBooth}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ec4a61] hover:bg-[#ff7888] text-xs font-bold text-white shadow-md shadow-[#ec4a61]/20 transition-all"
        >
          <Camera className="w-4 h-4" />
          <span className="hidden sm:inline">Photo Booth</span>
        </button>

        {/* Theme Picker Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#12151d] border border-[#2a3040]">
          {(['obsidian', 'midnight', 'ember', 'cyberpunk'] as AppTheme[]).map(t => (
            <button
              key={t}
              onClick={() => onThemeChange(t)}
              className={`w-6 h-6 rounded-md transition-all flex items-center justify-center text-[10px] ${
                activeTheme === t ? 'ring-2 ring-white scale-105' : 'opacity-60 hover:opacity-100'
              }`}
              style={{
                backgroundColor:
                  t === 'obsidian' ? '#181b24' : t === 'midnight' ? '#202442' : t === 'ember' ? '#54222a' : '#082f49',
              }}
              title={`Theme: ${t}`}
            >
              {t === 'obsidian' && <Moon className="w-3 h-3 text-slate-300" />}
              {t === 'midnight' && <Sun className="w-3 h-3 text-indigo-300" />}
              {t === 'ember' && <Flame className="w-3 h-3 text-rose-400" />}
              {t === 'cyberpunk' && <Terminal className="w-3 h-3 text-cyan-400" />}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
