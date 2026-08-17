import React from 'react';
import { X, Monitor, Video, Radio, ArrowRight, CheckCircle2, ShieldAlert, Sparkles, ExternalLink } from 'lucide-react';

interface ObsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ObsGuideModal: React.FC<ObsGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6 animate-fadeIn">
      <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#2a3040] flex items-center justify-between bg-[#090b10]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ec4a61]/20 border border-[#ec4a61]/40 flex items-center justify-center">
              <Monitor className="w-5 h-5 text-[#ec4a61]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">OBS Studio & Zoom Setup Guide</h2>
              <p className="text-xs text-[#98a1b3]">Stream live Spiderzir AR masks in Zoom, Discord, or Teams</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#181c26] text-[#98a1b3] hover:text-white border border-[#2a3040] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Note Banner */}
          <div className="p-3.5 rounded-xl bg-[#0b0d13] border border-amber-500/30 text-amber-300 text-xs leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold text-amber-200">How Web Virtual Cameras Work:</strong> Web applications inside browsers cannot directly install system hardware drivers. To pipe Spiderzir AR masks into Zoom or Discord, use <strong>OBS Studio</strong>'s built-in <strong>Virtual Camera</strong>.
            </div>
          </div>

          {/* Step 1 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#181c26] border border-[#2a3040]">
            <div className="w-7 h-7 rounded-full bg-[#ec4a61] text-white font-black text-xs flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Add Window Capture in OBS Studio</h3>
              <p className="text-xs text-[#98a1b3] leading-relaxed">
                Open OBS Studio → under <strong>Sources</strong> click <strong>+</strong> → select <strong>Window Capture</strong> → choose this browser window (<code className="text-[#ec4a61] bg-[#090b10] px-1.5 py-0.5 rounded">Spiderzir — Live AR Studio</code>).
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#181c26] border border-[#2a3040]">
            <div className="w-7 h-7 rounded-full bg-[#ec4a61] text-white font-black text-xs flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Start OBS Virtual Camera</h3>
              <p className="text-xs text-[#98a1b3] leading-relaxed">
                In the bottom-right <strong>Controls</strong> panel in OBS Studio, click <strong className="text-white">"Start Virtual Camera"</strong>.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#181c26] border border-[#2a3040]">
            <div className="w-7 h-7 rounded-full bg-[#62d7ae] text-[#090b10] font-black text-xs flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Select OBS Virtual Camera in Zoom</h3>
              <p className="text-xs text-[#98a1b3] leading-relaxed">
                In Zoom / Teams / Discord Settings → <strong>Video</strong> → set Camera to <strong className="text-[#62d7ae]">"OBS Virtual Camera"</strong>. Your live AR mask stream will now appear in your video call!
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#2a3040] bg-[#090b10] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#ec4a61] hover:bg-[#ff7888] font-bold text-xs text-white shadow-lg transition-all"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
};
