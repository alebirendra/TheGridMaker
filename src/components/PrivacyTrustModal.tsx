import React from 'react';
import { X, ShieldCheck, Terminal, Lock, CheckCircle2, Cpu } from 'lucide-react';

interface PrivacyTrustModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyTrustModal: React.FC<PrivacyTrustModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-emerald-50/50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">100% On-Device Privacy Guarantee</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <p className="text-sm font-semibold text-slate-900">
              Unlike other image tools, TheGridMaker never transmits, uploads, or stores your
              photographs on any remote server or cloud database.
            </p>
            <p>
              Every operation—from file loading and canvas scaling to K-Means color quantization,
              Sobel edge detection, and PDF generation—runs entirely inside your browser's local
              JavaScript runtime and HTML5 Canvas engine.
            </p>
          </div>

          {/* Three pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <Cpu className="w-4 h-4 text-emerald-600 mb-1.5" />
              <span className="font-bold text-slate-900 block mb-0.5">Local RAM Only</span>
              <p className="text-slate-500 text-[11px]">
                Images are read via the HTML5 FileReader API directly into browser memory.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <Lock className="w-4 h-4 text-emerald-600 mb-1.5" />
              <span className="font-bold text-slate-900 block mb-0.5">Zero Image Database</span>
              <p className="text-slate-500 text-[11px]">
                We have no image buckets or backend file servers. Confidential artwork stays yours.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-1.5" />
              <span className="font-bold text-slate-900 block mb-0.5">Works Offline</span>
              <p className="text-slate-500 text-[11px]">
                Once loaded, the grid engine functions flawlessly even with your Wi-Fi disconnected.
              </p>
            </div>
          </div>

          {/* DevTools Verification Walkthrough */}
          <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Terminal className="w-4 h-4" />
              <span>Verify It Yourself in Browser DevTools</span>
            </div>
            <p className="text-xs text-slate-300">
              Don't just take our word for it—you can verify zero network requests in 3 simple steps:
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 font-mono">
              <li>
                Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700">F12</kbd>{' '}
                (or right-click → <em>Inspect</em>) to open Developer Tools.
              </li>
              <li>
                Click on the <strong>Network</strong> tab and click "Clear" (trash/ban icon).
              </li>
              <li>
                Drag & drop any confidential photo onto TheGridMaker canvas.
              </li>
            </ol>
            <div className="p-2.5 bg-slate-800/80 rounded border border-slate-700 text-emerald-400 font-mono text-[11px]">
              ✓ Observation: Exactly 0 outgoing POST/PUT network requests will be made. Total transmitted image bytes = 0.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
