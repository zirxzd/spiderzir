import React from 'react';
import { Users, User, CheckCircle2, Sparkles, Copy, Layers } from 'lucide-react';
import { FaceSlotConfig, MultiFaceMode } from '../types';

interface MultiFaceControlProps {
  numFacesDetected: number;
  multiFaceMode: MultiFaceMode;
  selectedFaceIndex: number;
  faceSlots: FaceSlotConfig[];
  onModeChange: (mode: MultiFaceMode) => void;
  onSelectFaceSlot: (index: number) => void;
  onApplyToAllFaces: (fromIndex: number) => void;
}

export const MultiFaceControl: React.FC<MultiFaceControlProps> = ({
  numFacesDetected,
  multiFaceMode,
  selectedFaceIndex,
  faceSlots,
  onModeChange,
  onSelectFaceSlot,
  onApplyToAllFaces,
}) => {
  return (
    <div className="p-4 bg-[#12151d] rounded-2xl border border-[#2a3040] shadow-xl flex flex-col gap-3.5">
      {/* Header & Detected Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#ec4a61]/10 text-[#ec4a61]">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7]">
              Multi-Face Tracking
            </h2>
            <p className="text-[10px] text-[#8e98ac]">
              Detect & assign custom masks to multiple people
            </p>
          </div>
        </div>

        {/* Live Detected Count Badge */}
        <div
          className={`px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1.5 transition-all ${
            numFacesDetected > 0
              ? 'bg-[#62d7ae]/15 text-[#62d7ae] border-[#62d7ae]/30'
              : 'bg-[#181c26] text-[#8e98ac] border-[#2a3040]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              numFacesDetected > 0 ? 'bg-[#62d7ae] animate-pulse' : 'bg-[#8e98ac]'
            }`}
          />
          <span>{numFacesDetected} {numFacesDetected === 1 ? 'Face' : 'Faces'} Tracked</span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#090b10] rounded-xl border border-[#2a3040]">
        <button
          onClick={() => onModeChange('same')}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
            multiFaceMode === 'same'
              ? 'bg-[#ec4a61] text-white shadow-md shadow-[#ec4a61]/25'
              : 'text-[#98a1b3] hover:text-white hover:bg-[#181c26]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Same Mask All</span>
        </button>

        <button
          onClick={() => onModeChange('independent')}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
            multiFaceMode === 'independent'
              ? 'bg-[#ec4a61] text-white shadow-md shadow-[#ec4a61]/25'
              : 'text-[#98a1b3] hover:text-white hover:bg-[#181c26]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Custom Per Face</span>
        </button>
      </div>

      {/* Face Slot Selection Tabs (Only active in 'independent' mode) */}
      {multiFaceMode === 'independent' && (
        <div className="flex flex-col gap-2.5 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#98a1b3]">Select Face to Configure:</span>
            <button
              onClick={() => onApplyToAllFaces(selectedFaceIndex)}
              className="text-[#62d7ae] hover:underline font-semibold flex items-center gap-1 text-[10px]"
              title="Copy active face mask to all other face slots"
            >
              <Copy className="w-3 h-3" />
              <span>Apply Face {selectedFaceIndex + 1} to All</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {faceSlots.map((slot, index) => {
              const isDetected = index < numFacesDetected;
              const isSelected = selectedFaceIndex === index;
              const maskTitle = slot.customMaskUrl
                ? 'Custom'
                : slot.activeMask?.name || 'Default';

              return (
                <button
                  key={slot.id}
                  onClick={() => onSelectFaceSlot(index)}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-[#222838] border-[#ec4a61] text-white ring-1 ring-[#ec4a61]'
                      : 'bg-[#181c26] border-[#2a3040] text-[#98a1b3] hover:border-[#3b445c] hover:text-white'
                  }`}
                >
                  {/* Live Detection Pulse Indicator */}
                  <span
                    className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                      isDetected ? 'bg-[#62d7ae] animate-pulse' : 'bg-[#3b445c]'
                    }`}
                    title={isDetected ? 'Face active in live stream' : 'Face not detected'}
                  />

                  <User className={`w-4 h-4 mb-1 ${isSelected ? 'text-[#ec4a61]' : ''}`} />
                  <span className="text-[11px] font-bold">Face {index + 1}</span>
                  <span className="text-[9px] text-[#8e98ac] truncate max-w-[55px]">
                    {maskTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Target Info Banner */}
          <div className="p-2.5 rounded-xl bg-[#181c26] border border-[#2a3040] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#ec4a61]" />
              <span>
                Configuring: <strong className="text-white">Face {selectedFaceIndex + 1}</strong>
              </span>
            </div>
            <span className="text-[10px] text-[#8e98ac]">
              {selectedFaceIndex < numFacesDetected ? 'In Stream' : 'Waiting for Face'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
