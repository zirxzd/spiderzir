import React, { useState } from 'react';
import { X, Download, Trash2, Camera, Sparkles, Check, Share2, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SnapshotPhoto } from '../types';

interface PhotoBoothModalProps {
  isOpen: boolean;
  snapshots: SnapshotPhoto[];
  onClose: () => void;
  onTakeSnapshot: () => void;
  onDeleteSnapshot: (id: string) => void;
}

export const PhotoBoothModal: React.FC<PhotoBoothModalProps> = ({
  isOpen,
  snapshots,
  onClose,
  onTakeSnapshot,
  onDeleteSnapshot,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<SnapshotPhoto | null>(
    snapshots.length > 0 ? snapshots[0] : null
  );

  if (!isOpen) return null;

  const activePhoto = selectedPhoto || (snapshots.length > 0 ? snapshots[0] : null);

  const handleDownload = (photo: SnapshotPhoto) => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = `spiderzir-ar-photo-${Date.now()}.png`;
    a.click();

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#ec4a61', '#ff7888', '#62d7ae', '#ffffff'],
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6 animate-fadeIn">
      <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="p-4 md:p-5 border-b border-[#2a3040] flex items-center justify-between bg-[#090b10]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ec4a61]/20 border border-[#ec4a61]/40 flex items-center justify-center">
              <Camera className="w-4 h-4 text-[#ec4a61]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Spiderzir Photo Booth</h2>
              <p className="text-xs text-[#98a1b3]">High-Res AR Snapshot Gallery</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onTakeSnapshot}
              className="px-4 py-2 rounded-xl bg-[#ec4a61] hover:bg-[#ff7888] font-bold text-xs text-white shadow-lg shadow-[#ec4a61]/30 transition-all flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Take New Photo</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#181c26] text-[#98a1b3] hover:text-white border border-[#2a3040] transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Photo View */}
          <div className="md:col-span-2 flex flex-col items-center justify-center bg-[#050609] border border-[#2a3040] rounded-xl p-3 min-h-[360px]">
            {activePhoto ? (
              <div className="w-full flex flex-col items-center">
                <div className="relative max-h-[460px] rounded-lg overflow-hidden border border-[#2a3040] shadow-2xl mb-4">
                  <img
                    src={activePhoto.dataUrl}
                    alt="AR Snapshot"
                    className="max-h-[440px] w-auto object-contain"
                  />
                </div>

                <div className="w-full flex items-center justify-between px-2">
                  <div className="text-left">
                    <span className="text-xs font-bold text-white block">
                      Mask: {activePhoto.maskName}
                    </span>
                    <span className="text-[11px] text-[#98a1b3] block">
                      {activePhoto.timestamp} • Pose: {activePhoto.expression}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownload(activePhoto)}
                      className="px-4 py-2 rounded-xl bg-[#62d7ae] hover:bg-[#72e8be] text-xs font-bold text-[#090b10] shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PNG</span>
                    </button>

                    <button
                      onClick={() => onDeleteSnapshot(activePhoto.id)}
                      className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
                      title="Delete snapshot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <ImageIcon className="w-12 h-12 text-[#2a3040] mx-auto mb-3" />
                <p className="text-sm font-bold text-[#98a1b3] mb-1">No Photos Captured Yet</p>
                <p className="text-xs text-[#98a1b3]/70 mb-4">
                  Start the camera and click "Capture Snapshot" to take high-res AR mask photos.
                </p>
              </div>
            )}
          </div>

          {/* Snapshots Grid Sidebar */}
          <div className="flex flex-col h-full border-l border-[#2a3040]/50 pl-0 md:pl-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7] mb-3">
              Gallery ({snapshots.length})
            </h3>

            {snapshots.length === 0 ? (
              <p className="text-xs text-[#98a1b3] italic">Captured photos will appear here.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 overflow-y-auto max-h-[420px] pr-1">
                {snapshots.map((photo) => (
                  <button
                    key={photo.id}
                    onClick={() => setSelectedPhoto(photo)}
                    className={`relative rounded-xl border p-1 overflow-hidden transition-all text-left ${
                      activePhoto?.id === photo.id
                        ? 'border-[#ec4a61] bg-[#ec4a61]/10 ring-2 ring-[#ec4a61]/40'
                        : 'border-[#2a3040] bg-[#181c26] hover:border-[#ec4a61]/50'
                    }`}
                  >
                    <img
                      src={photo.dataUrl}
                      alt="Thumbnail"
                      className="w-full h-24 object-cover rounded-lg mb-1"
                    />
                    <span className="block text-[10px] font-bold text-white truncate px-1">
                      {photo.maskName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
