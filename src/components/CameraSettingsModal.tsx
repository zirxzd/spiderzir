import React from 'react';
import { X, Video, RefreshCw, Settings, ShieldCheck } from 'lucide-react';
import { CameraState } from '../types';

interface CameraSettingsModalProps {
  isOpen: boolean;
  cameraState: CameraState;
  onClose: () => void;
  onSelectDevice: (deviceId: string) => void;
  onToggleMirror: () => void;
}

export const CameraSettingsModal: React.FC<CameraSettingsModalProps> = ({
  isOpen,
  cameraState,
  onClose,
  onSelectDevice,
  onToggleMirror,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6 animate-fadeIn">
      <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#2a3040] flex items-center justify-between bg-[#090b10]">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-[#ec4a61]" />
            <h2 className="text-base font-bold text-white">Camera & Video Settings</h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#181c26] text-[#98a1b3] hover:text-white border border-[#2a3040]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          {/* Select Camera Device */}
          <div>
            <label className="block text-xs font-bold text-[#aeb6c7] uppercase mb-1.5">
              Select Camera Device
            </label>
            <select
              value={cameraState.deviceId || ''}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#181c26] border border-[#2a3040] text-xs text-white focus:outline-none focus:border-[#ec4a61]"
            >
              {cameraState.devices.map((device, i) => (
                <option key={device.deviceId || i} value={device.deviceId}>
                  {device.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          </div>

          {/* Mirror Toggle */}
          <div className="p-3.5 rounded-xl bg-[#181c26] border border-[#2a3040] flex items-center justify-between">
            <div>
              <span className="block text-xs font-bold text-white">Horizontal Camera Mirror</span>
              <span className="block text-[11px] text-[#98a1b3]">Flip camera video feed left-to-right</span>
            </div>

            <button
              onClick={onToggleMirror}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                cameraState.mirror
                  ? 'bg-[#ec4a61] text-white shadow-md'
                  : 'bg-[#090b10] text-[#98a1b3] border border-[#2a3040]'
              }`}
            >
              {cameraState.mirror ? 'Mirrored ON' : 'Normal'}
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#2a3040] bg-[#090b10] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#ec4a61] font-bold text-xs text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
