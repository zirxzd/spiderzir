import React, { useState, useEffect } from 'react';
import { X, Smartphone, Monitor, Apple, ShieldCheck, Download, CheckCircle2, Copy, Sparkles, Terminal, Cpu } from 'lucide-react';

interface NativeAppsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NativeAppsModal: React.FC<NativeAppsModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert(
        'To install Spiderzir directly on your device:\n\n' +
          '• Chrome / Edge (Windows/Mac/Android): Click the "Install Spiderzir" icon in your address bar.\n' +
          '• Safari (iOS/Mac): Click "Share" -> "Add to Home Screen" or "Add to Dock".'
      );
    }
  };

  const copyToClipboard = (code: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedScript(label);
    setTimeout(() => setCopiedScript(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#12151d] border border-[#2a3040] rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-[#2a3040] flex items-center justify-between sticky top-0 bg-[#12151d] z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#ec4a61]/15 text-[#ec4a61] border border-[#ec4a61]/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Cross-Platform Apps: .EXE, .APK & .DMG
              </h2>
              <p className="text-xs text-[#98a1b3]">
                Install or build native executables for Windows, Android, and macOS with full camera access
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-[#181c26] text-[#98a1b3] hover:text-white hover:bg-[#2a3040] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-6">
          {/* Quick PWA 1-Click Installation Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-[#ec4a61]/20 via-[#222838] to-[#181c26] border border-[#ec4a61]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#ec4a61] text-white shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Instant Device App (PWA)</h3>
                <p className="text-xs text-[#aeb6c7]">
                  Runs natively on Windows, macOS & Android with camera permissions, no compilation needed.
                </p>
              </div>
            </div>

            <button
              onClick={handleInstallPwa}
              className="px-4 py-2.5 bg-[#ec4a61] hover:bg-[#ff7888] text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-[#ec4a61]/25 flex items-center gap-2 shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{isInstalled ? 'App Installed' : 'Install App on Device'}</span>
            </button>
          </div>

          {/* Three Platform App Build Targets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Windows .EXE */}
            <div className="p-4 rounded-xl bg-[#181c26] border border-[#2a3040] flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-blue-400" />
                <h4 className="text-sm font-bold text-white">Windows Executable (.EXE)</h4>
              </div>

              <p className="text-xs text-[#8e98ac]">
                Standalone desktop window installer (NSIS) using Electron shell.
              </p>

              <div className="p-2.5 rounded-lg bg-[#090b10] border border-[#2a3040] font-mono text-[11px] text-slate-300 flex items-center justify-between">
                <span>npm run build:exe</span>
                <button
                  onClick={() => copyToClipboard('npm run build:exe', 'exe')}
                  className="p-1 hover:text-white text-[#8e98ac]"
                  title="Copy command"
                >
                  {copiedScript === 'exe' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="text-[10px] text-[#8e98ac] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-green-400" />
                <span>Webcam & Direct3D WebGL Enabled</span>
              </div>
            </div>

            {/* 2. Android .APK */}
            <div className="p-4 rounded-xl bg-[#181c26] border border-[#2a3040] flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Android Package (.APK)</h4>
              </div>

              <p className="text-xs text-[#8e98ac]">
                Native Android app package compiled via Capacitor Android SDK.
              </p>

              <div className="p-2.5 rounded-lg bg-[#090b10] border border-[#2a3040] font-mono text-[11px] text-slate-300 flex items-center justify-between">
                <span>npm run build:apk</span>
                <button
                  onClick={() => copyToClipboard('npm run build:apk', 'apk')}
                  className="p-1 hover:text-white text-[#8e98ac]"
                  title="Copy command"
                >
                  {copiedScript === 'apk' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="text-[10px] text-[#8e98ac] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-green-400" />
                <span>Camera Permission Manifest Configured</span>
              </div>
            </div>

            {/* 3. macOS .DMG */}
            <div className="p-4 rounded-xl bg-[#181c26] border border-[#2a3040] flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2">
                <Apple className="w-5 h-5 text-purple-400" />
                <h4 className="text-sm font-bold text-white">macOS Installer (.DMG)</h4>
              </div>

              <p className="text-xs text-[#8e98ac]">
                Disk image installer package with Apple camera entitlements.
              </p>

              <div className="p-2.5 rounded-lg bg-[#090b10] border border-[#2a3040] font-mono text-[11px] text-slate-300 flex items-center justify-between">
                <span>npm run build:dmg</span>
                <button
                  onClick={() => copyToClipboard('npm run build:dmg', 'dmg')}
                  className="p-1 hover:text-white text-[#8e98ac]"
                  title="Copy command"
                >
                  {copiedScript === 'dmg' ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="text-[10px] text-[#8e98ac] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-green-400" />
                <span>AVFoundation Camera Entitlements Included</span>
              </div>
            </div>
          </div>

          {/* Permissions & Security Compliance Details */}
          <div className="p-4 rounded-xl bg-[#181c26] border border-[#2a3040] flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#aeb6c7] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#ec4a61]" />
              Device Permissions & Hardware Compatibility
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#8e98ac]">
              <div className="p-3 rounded-lg bg-[#090b10] border border-[#2a3040] flex flex-col gap-1">
                <strong className="text-white flex items-center gap-1">
                  <Monitor className="w-3.5 h-3.5 text-blue-400" /> Windows (.exe)
                </strong>
                <span>
                  Uses Electron shell. Auto-prompts for Windows Media Foundation webcam permissions on first launch.
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#090b10] border border-[#2a3040] flex flex-col gap-1">
                <strong className="text-white flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Android (.apk)
                </strong>
                <span>
                  Configured with <code className="text-[#ec4a61]">android.permission.CAMERA</code> in Capacitor manifest with WebGL fallback.
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#090b10] border border-[#2a3040] flex flex-col gap-1">
                <strong className="text-white flex items-center gap-1">
                  <Apple className="w-3.5 h-3.5 text-purple-400" /> macOS (.dmg)
                </strong>
                <span>
                  Contains <code className="text-[#ec4a61]">NSCameraUsageDescription</code> in entitlements plist for Gatekeeper verification.
                </span>
              </div>
            </div>
          </div>

          {/* Automated GitHub CI/CD Pipeline Box */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-900/30 via-[#181c26] to-[#090b10] border border-purple-500/30 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Automated GitHub CI/CD Builds</h4>
            </div>
            <p className="text-xs text-[#aeb6c7]">
              When you export or push this repository to GitHub, the included <code className="text-purple-300 bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-500/30">.github/workflows/build-executables.yml</code> pipeline automatically compiles all 3 native files in parallel on native cloud servers:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300 font-mono">
              <div className="p-2 rounded bg-[#090b10] border border-[#2a3040] flex items-center justify-between">
                <span>🍏 macos-latest</span>
                <span className="text-purple-400 font-bold">.DMG</span>
              </div>
              <div className="p-2 rounded bg-[#090b10] border border-[#2a3040] flex items-center justify-between">
                <span>🪟 windows-latest</span>
                <span className="text-blue-400 font-bold">.EXE</span>
              </div>
              <div className="p-2 rounded bg-[#090b10] border border-[#2a3040] flex items-center justify-between">
                <span>🤖 ubuntu-latest</span>
                <span className="text-emerald-400 font-bold">.APK</span>
              </div>
            </div>
          </div>

          {/* Conversion Instructions */}
          <div className="p-4 rounded-xl bg-[#090b10] border border-[#2a3040] flex flex-col gap-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#62d7ae]" /> Exporting to GitHub / Local Build:
            </h4>
            <ol className="list-decimal list-inside text-xs text-[#98a1b3] space-y-1">
              <li>Export or push this app repository to <strong>GitHub</strong> via the top right menu or GitHub import.</li>
              <li>Open your GitHub repository's <strong>Actions</strong> tab to see the automated build workflow compiling <strong>.DMG</strong>, <strong>.EXE</strong>, and <strong>.APK</strong>.</li>
              <li>Click on the completed run to download your ready-to-run <strong>.dmg</strong> installer!</li>
              <li>Or run <code className="text-white bg-[#181c26] px-1.5 py-0.5 rounded border border-[#2a3040]">npm run build:dmg</code> locally on macOS.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
