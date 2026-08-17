import React, { useRef, useState } from 'react';
import { Upload, Trash2, Sparkles, Globe, Link, AlertCircle } from 'lucide-react';
import { MaskPreset } from '../types';

interface MaskLibraryProps {
  activeMask?: MaskPreset | null;
  customMaskUrl: string | null;
  targetFaceLabel?: string;
  onSelectPreset?: (preset: MaskPreset) => void;
  onUploadCustomMask: (dataUrl: string, imageElement: HTMLImageElement) => void;
  onClearCustomMask: () => void;
}

export const MaskLibrary: React.FC<MaskLibraryProps> = ({
  customMaskUrl,
  targetFaceLabel,
  onUploadCustomMask,
  onClearCustomMask,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [webUrlInput, setWebUrlInput] = useState('');
  const [isLoadingWebUrl, setIsLoadingWebUrl] = useState(false);

  const processFile = (file: File) => {
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) return;

      const img = new Image();
      img.onload = () => {
        onUploadCustomMask(result, img);
      };
      img.onerror = () => {
        setUploadError('Failed to load uploaded image.');
      };
      img.src = result;
    };
    reader.onerror = () => {
      setUploadError('Error reading file.');
    };
    reader.readAsDataURL(file);
  };

  const loadFromWebUrl = (url: string) => {
    if (!url.trim()) return;
    setUploadError(null);
    setIsLoadingWebUrl(true);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setIsLoadingWebUrl(false);
      onUploadCustomMask(url, img);
    };
    img.onerror = () => {
      setIsLoadingWebUrl(false);
      // Try loading without crossOrigin constraint if CORS blocked
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        onUploadCustomMask(url, fallbackImg);
      };
      fallbackImg.onerror = () => {
        setUploadError('Could not load image from this web URL. Please check the link or try another PNG.');
      };
      fallbackImg.src = url;
    };
    img.src = url;
  };

  const handleWebUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadFromWebUrl(webUrlInput);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#ec4a61]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7]">
            1 · Built-In App Mask & Custom Import
          </h2>
        </div>
        {targetFaceLabel ? (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ec4a61]/20 text-[#ec4a61] border border-[#ec4a61]/30">
            For: {targetFaceLabel}
          </span>
        ) : (
          <span className="text-[11px] text-[#98a1b3]">GitHub Bundled</span>
        )}
      </div>

      {/* Bundled Asset Card */}
      <div className="p-3 bg-[#181c26] rounded-xl border border-[#2a3040] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-[#090b10] border border-[#2a3040] p-1 overflow-hidden shrink-0">
            <img
              src="/mask.png"
              alt="Bundled Raimi Spider-Man Mask"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-[#ec4a61]/20 text-[#ec4a61]">
                Bundled Asset
              </span>
              <span className="text-[10px] text-[#8e98ac]">mask.png</span>
            </div>
            <h3 className="text-xs font-bold text-white">Tobey Maguire Raimi Mask (2002)</h3>
            <p className="text-[10px] text-[#98a1b3]">Pre-installed PNG in repository for GitHub & ZIP export</p>
          </div>
        </div>

        <button
          onClick={() => {
            onClearCustomMask();
            const img = new Image();
            img.onload = () => onUploadCustomMask('/mask.png', img);
            img.src = '/mask.png';
          }}
          className="px-3 py-1.5 bg-[#222838] hover:bg-[#ec4a61] text-white font-bold text-xs rounded-lg transition-all shrink-0 border border-[#3b445c]"
        >
          Load Mask
        </button>
      </div>

      {/* Load Spider-Man Mask from Web Image URL */}
      <div className="p-3 bg-[#181c26] rounded-xl border border-[#2a3040] space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-white flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#62d7ae]" />
            Import Spider-Man Mask from Web URL
          </label>
          <span className="text-[10px] text-[#8e98ac]">Google / Image Link</span>
        </div>

        <form onSubmit={handleWebUrlSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Link className="w-3.5 h-3.5 text-[#8e98ac] absolute left-2.5 top-2.5" />
            <input
              type="url"
              placeholder="Paste Spider-Man mask image URL (https://...)"
              value={webUrlInput}
              onChange={(e) => setWebUrlInput(e.target.value)}
              className="w-full bg-[#12151d] border border-[#2a3040] rounded-lg text-xs text-white pl-8 pr-3 py-2 focus:outline-none focus:border-[#ec4a61]"
            />
          </div>
          <button
            type="submit"
            disabled={isLoadingWebUrl || !webUrlInput.trim()}
            className="px-3 py-2 bg-[#ec4a61] hover:bg-[#ff5a73] disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shrink-0"
          >
            {isLoadingWebUrl ? 'Loading...' : 'Load'}
          </button>
        </form>
      </div>

      {/* Custom Mask Upload Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-3.5 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-[#ec4a61] bg-[#ec4a61]/10'
            : customMaskUrl
            ? 'border-[#62d7ae] bg-[#62d7ae]/5'
            : 'border-[#2a3040] bg-[#181c26] hover:border-[#ec4a61]/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {customMaskUrl ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-[#090b10] border border-[#2a3040] p-1 overflow-hidden flex-shrink-0">
                <img
                  src={customMaskUrl}
                  alt="Custom Mask Preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-left">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#62d7ae]/20 text-[#62d7ae] mb-0.5">
                  Web/Custom Mask Active
                </span>
                <p className="text-xs font-semibold text-white">Active Custom Overlay</p>
                <p className="text-[10px] text-[#98a1b3]">Click or drag to replace</p>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onClearCustomMask();
              }}
              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
              title="Remove custom mask"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-1">
            <Upload className="w-5 h-5 text-[#ec4a61] mb-1" />
            <p className="text-xs font-bold text-white mb-0.5">Upload Local Spider-Man PNG</p>
            <p className="text-[10px] text-[#98a1b3]">
              Drag & drop or click to choose local image file
            </p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="text-xs text-red-400 flex items-center gap-1.5 p-2 bg-red-500/10 rounded-lg border border-red-500/20">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};
