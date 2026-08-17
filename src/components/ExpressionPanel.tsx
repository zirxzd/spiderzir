import React from 'react';
import { Smile, AlertCircle, Info, Sparkles } from 'lucide-react';
import { ExpressionEstimate } from '../types';

interface ExpressionPanelProps {
  expression: ExpressionEstimate | null;
}

export const ExpressionPanel: React.FC<ExpressionPanelProps> = ({ expression }) => {
  return (
    <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Smile className="w-4 h-4 text-[#ec4a61]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7]">
            3 · Expression Estimate
          </h2>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181c26] text-[#98a1b3] border border-[#2a3040]">
          MediaPipe Blendshapes
        </span>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3.5 rounded-xl bg-[#181c26] border border-[#2a3040]">
          <span className="block text-[11px] text-[#98a1b3] mb-1">Detected Pose Mood</span>
          <strong className="text-sm font-bold text-white tracking-tight block truncate">
            {expression ? expression.primary : '—'}
          </strong>
        </div>

        <div className="p-3.5 rounded-xl bg-[#181c26] border border-[#2a3040]">
          <span className="block text-[11px] text-[#98a1b3] mb-1">Estimate Confidence</span>
          <strong className="text-sm font-bold text-[#62d7ae] font-mono block">
            {expression ? `${expression.confidence}%` : '—'}
          </strong>
          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-[#090b10] overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-[#ec4a61] to-[#62d7ae] transition-all duration-300"
              style={{ width: expression ? `${expression.confidence}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Honest Disclaimer Box */}
      <div className="p-3 rounded-xl bg-[#090b10] border border-[#2a3040] text-[11px] text-[#98a1b3] leading-relaxed flex items-start gap-2">
        <Info className="w-4 h-4 text-[#ec4a61] flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Note:</strong> Expression estimates are derived from geometric landmark & blendshape coefficients (e.g. open jaw, eye wideness, smile curves). They do not accurately or clinically read a person’s emotions or internal mood.
        </p>
      </div>
    </div>
  );
};
