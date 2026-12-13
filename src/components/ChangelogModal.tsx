import React from 'react';
import { X, History, Sparkles, CheckCircle2 } from 'lucide-react';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RELEASES = [
  {
    version: 'v2.4.0',
    date: 'October 2026',
    title: 'The Pro Creative Suite & Poster Engine',
    items: [
      'Multi-sheet Poster Splitter with overlap dashed guides, corner cut ticks, and cover assembly sheet.',
      'Paint-by-Number generator powered by client-side K-Means color clustering and swatch palette legend.',
      'Printable line art Coloring Page generator with adjustable edge thresholds.',
      '1-, 2-, and 3-point perspective grid generator with transparent PNG export for Procreate and Photoshop.',
      '30-Day Grid Drawing Challenge with streak tracking and PDF Certificate of Mastery.',
    ],
  },
  {
    version: 'v2.0.0',
    date: 'August 2026',
    title: 'Instagram Splitter & Local Canvas Drafts',
    items: [
      '3×3, 3×2, and 3×1 Instagram profile grid splitter with smart reverse posting numbers.',
      'Instant ZIP archive download of all cut tiles via JSZip.',
      'Automatic localStorage draft persistence: never lose grid or crop adjustments on browser refresh.',
      'Mural scaling calculator with physical unit conversions (feet, inches, cm).',
    ],
  },
  {
    version: 'v1.0.0',
    date: 'May 2026',
    title: 'Core Grid Engine Launch',
    items: [
      '100% On-device HTML5 Canvas processing with zero server uploads.',
      'A1 coordinate labels, line thickness, opacity, color picker, and diagonal cell crosses.',
      'Non-destructive crop, 90° rotation, and ±15° horizon leveling.',
      'Blank grid paper generator with customizable background colors and PDF export.',
    ],
  },
];

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">Product Changelog & Updates</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {RELEASES.map((rel) => (
            <div key={rel.version} className="relative pl-6 border-l-2 border-slate-200 space-y-2">
              <div className="absolute -left-1.5 top-0.5 w-3 h-3 rounded-full bg-slate-900 border-2 border-white" />
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                  {rel.version}
                </span>
                <span className="text-xs text-slate-500 font-medium">{rel.date}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{rel.title}</h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {rel.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
