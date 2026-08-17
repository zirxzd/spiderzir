import React from 'react';
import { Sliders, RotateCcw, Eye, Shield, MoveHorizontal, MoveVertical, RotateCw, Maximize2, Cpu, Scissors, Blend, Sparkles, UserCheck } from 'lucide-react';
import { CalibrationSettings } from '../types';

interface CalibrationPanelProps {
  calibration: CalibrationSettings;
  targetFaceLabel?: string;
  onChange: (key: keyof CalibrationSettings, value: number | boolean | string) => void;
  onReset: () => void;
}

export const CalibrationPanel: React.FC<CalibrationPanelProps> = ({
  calibration,
  targetFaceLabel,
  onChange,
  onReset,
}) => {
  return (
    <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#2a3040]">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#ec4a61]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7]">
            2 · Mask Fitting & Engine {targetFaceLabel ? `(${targetFaceLabel})` : ''}
          </h2>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1 text-xs text-[#ec4a61] hover:text-[#ff7888] font-semibold transition-all"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Fit</span>
        </button>
      </div>

      {/* Automatic Head Adjusting Software Section */}
      <div className="p-3 bg-gradient-to-r from-[#1e1b2e] to-[#181c26] border border-[#3b3252] rounded-xl space-y-2.5 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#a855f7] animate-pulse" />
            <span className="text-xs font-bold text-white tracking-wide">
              Automatic Head Size Adjuster
            </span>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={calibration.autoHeadFit ?? true}
              onChange={(e) => onChange('autoHeadFit', e.target.checked)}
              className="w-4 h-4 rounded accent-[#a855f7] cursor-pointer"
            />
            <span className="text-[11px] font-bold text-[#c084fc]">
              {(calibration.autoHeadFit ?? true) ? 'ACTIVE' : 'OFF'}
            </span>
          </label>
        </div>

        <p className="text-[11px] text-[#9ca3af] leading-relaxed">
          Smart scaling algorithm detects small/slim head proportions in real-time to fit masks snugly around your jawline.
        </p>

        {/* Head Preset Buttons */}
        <div className="space-y-1 pt-1">
          <span className="text-[10px] uppercase font-bold text-[#aeb6c7] tracking-wider flex items-center gap-1">
            <UserCheck className="w-3 h-3 text-[#a855f7]" />
            Head Scale Preset
          </span>
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#12151d] rounded-lg border border-[#2a3040]">
            {(['auto', 'slim', 'standard', 'broad'] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  onChange('headSizePreset', preset);
                  if (preset !== 'auto') onChange('autoHeadFit', false);
                  else onChange('autoHeadFit', true);
                }}
                className={`py-1 px-1.5 rounded text-[10px] font-bold capitalize transition-all text-center ${
                  (calibration.headSizePreset || 'auto') === preset
                    ? 'bg-[#a855f7] text-white shadow-sm'
                    : 'text-[#8e98ac] hover:text-white hover:bg-[#222838]'
                }`}
              >
                {preset === 'slim' ? 'Slim Head' : preset === 'broad' ? 'Broad' : preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Render Engine Selection */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8e98ac] flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#62d7ae]" />
          Render Alignment Engine
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#181c26] rounded-xl border border-[#2a3040]">
          <button
            onClick={() => onChange('renderEngine', '3d-mesh')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center ${
              calibration.renderEngine === '3d-mesh'
                ? 'bg-[#ec4a61] text-white shadow-md'
                : 'text-[#8e98ac] hover:text-white hover:bg-[#222838]'
            }`}
          >
            3D Mesh Weave
          </button>
          <button
            onClick={() => onChange('renderEngine', 'contour-wrap')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center ${
              calibration.renderEngine === 'contour-wrap'
                ? 'bg-[#ec4a61] text-white shadow-md'
                : 'text-[#8e98ac] hover:text-white hover:bg-[#222838]'
            }`}
          >
            Contour Wrap
          </button>
          <button
            onClick={() => onChange('renderEngine', 'flat-overlay')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center ${
              calibration.renderEngine === 'flat-overlay'
                ? 'bg-[#ec4a61] text-white shadow-md'
                : 'text-[#8e98ac] hover:text-white hover:bg-[#222838]'
            }`}
          >
            Flat Overlay
          </button>
        </div>
      </div>

      {/* Background Removal & Keying Controls */}
      <div className="p-3 bg-[#181c26] rounded-xl border border-[#2a3040] space-y-2.5">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs text-white font-semibold flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-[#ec4a61]" />
            Auto-Remove White Backgrounds
          </span>
          <input
            type="checkbox"
            checked={calibration.autoRemoveWhiteBg}
            onChange={(e) => onChange('autoRemoveWhiteBg', e.target.checked)}
            className="w-4 h-4 rounded accent-[#ec4a61] cursor-pointer"
          />
        </label>

        {calibration.autoRemoveWhiteBg && (
          <div className="pt-1 space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-[#8e98ac]">White Key Threshold</span>
              <span className="font-mono text-white font-bold">{calibration.whiteBgThreshold}</span>
            </div>
            <input
              type="range"
              min={150}
              max={250}
              value={calibration.whiteBgThreshold}
              onChange={(e) => onChange('whiteBgThreshold', Number(e.target.value))}
              className="w-full accent-[#ec4a61] h-1.5 bg-[#12151d] rounded-lg cursor-pointer"
            />
          </div>
        )}

        <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-[#2a3040]">
          <span className="text-xs text-white font-semibold flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#62d7ae]" />
            Cut Out Live Eye Holes
          </span>
          <input
            type="checkbox"
            checked={calibration.cutOutEyes}
            onChange={(e) => onChange('cutOutEyes', e.target.checked)}
            className="w-4 h-4 rounded accent-[#62d7ae] cursor-pointer"
          />
        </label>
      </div>

      {/* Dimension Sliders */}
      <div className="space-y-3">
        {/* Coverage Overall Scale */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#98a1b3] flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#ec4a61]" />
              Overall Scale
            </span>
            <span className="font-mono text-white font-bold">{calibration.coverage}%</span>
          </div>
          <input
            type="range"
            min={90}
            max={160}
            value={calibration.coverage}
            onChange={(e) => onChange('coverage', Number(e.target.value))}
            className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
          />
        </div>

        {/* Mask Width Stretch */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#98a1b3] flex items-center gap-1.5">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#ec4a61]" />
              Mask Width (Cheeks)
            </span>
            <span className="font-mono text-white font-bold">{calibration.maskWidth}%</span>
          </div>
          <input
            type="range"
            min={70}
            max={150}
            value={calibration.maskWidth}
            onChange={(e) => onChange('maskWidth', Number(e.target.value))}
            className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
          />
        </div>

        {/* Mask Height Stretch */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#98a1b3] flex items-center gap-1.5">
              <MoveVertical className="w-3.5 h-3.5 text-[#ec4a61]" />
              Mask Height (Forehead/Chin)
            </span>
            <span className="font-mono text-white font-bold">{calibration.maskHeight}%</span>
          </div>
          <input
            type="range"
            min={70}
            max={150}
            value={calibration.maskHeight}
            onChange={(e) => onChange('maskHeight', Number(e.target.value))}
            className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
          />
        </div>

        {/* Shifts */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-[#98a1b3]">Shift Y</span>
              <span className="font-mono text-white font-bold">{calibration.offsetY}px</span>
            </div>
            <input
              type="range"
              min={-80}
              max={80}
              value={calibration.offsetY}
              onChange={(e) => onChange('offsetY', Number(e.target.value))}
              className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-[#98a1b3]">Shift X</span>
              <span className="font-mono text-white font-bold">{calibration.offsetX}px</span>
            </div>
            <input
              type="range"
              min={-80}
              max={80}
              value={calibration.offsetX}
              onChange={(e) => onChange('offsetX', Number(e.target.value))}
              className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Fine Rotation */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#98a1b3] flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-[#ec4a61]" />
              Rotation Angle
            </span>
            <span className="font-mono text-white font-bold">{calibration.rotation}°</span>
          </div>
          <input
            type="range"
            min={-45}
            max={45}
            value={calibration.rotation}
            onChange={(e) => onChange('rotation', Number(e.target.value))}
            className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
          />
        </div>

        {/* Opacity & Blend Mode */}
        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#2a3040]">
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-[#98a1b3]">Opacity</span>
              <span className="font-mono text-white font-bold">{calibration.opacity}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={calibration.opacity}
              onChange={(e) => onChange('opacity', Number(e.target.value))}
              className="w-full accent-[#ec4a61] h-1.5 bg-[#181c26] rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="text-[11px] mb-1 text-[#98a1b3] flex items-center gap-1">
              <Blend className="w-3 h-3 text-[#ec4a61]" />
              Blend Mode
            </div>
            <select
              value={calibration.blendMode}
              onChange={(e) => onChange('blendMode', e.target.value)}
              className="w-full bg-[#181c26] border border-[#2a3040] rounded-lg text-xs text-white p-1 focus:outline-none focus:border-[#ec4a61]"
            >
              <option value="source-over">Normal</option>
              <option value="multiply">Multiply (Shadows)</option>
              <option value="overlay">Overlay (Skin Light)</option>
              <option value="screen">Screen (Glow)</option>
            </select>
          </div>
        </div>

        {/* Debug Wireframe Shell Toggle */}
        <div className="pt-2 border-t border-[#2a3040]">
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-xs text-white font-semibold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#ec4a61]" />
              Show Debug Face Shell
            </span>
            <input
              type="checkbox"
              checked={calibration.showDebugShell}
              onChange={(e) => onChange('showDebugShell', e.target.checked)}
              className="w-4 h-4 rounded accent-[#ec4a61] cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
