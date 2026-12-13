import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface FAQModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FAQS = [
  {
    q: 'How does the grid method work for drawing and painting?',
    a: 'The grid method is a classical technique used by Da Vinci, Dürer, and Renaissance masters. You overlay a grid on a reference image and a matching grid on your drawing surface. By drawing one square at a time, you bypass brain cognitive biases and capture true spatial proportions, angles, and negative space with pinpoint accuracy.',
  },
  {
    q: 'Is it really true that my images are never uploaded to a server?',
    a: 'Yes, 100%! All image resizing, color clustering, grid drawing, and PDF generation are done strictly on your device using the HTML5 Canvas API and Web Workers. We have no backend image database, and no photo bytes are ever transmitted over the network.',
  },
  {
    q: 'Can I print blank grid paper for my sketchbook or classroom?',
    a: 'Yes. Switch to "Blank Grid Paper" in the editor or click "Download Printable Grid Paper (Letter PDF)" on the Export tab to generate crisp grid paper with custom row/column counts and A1 coordinates.',
  },
  {
    q: 'How does the Poster Splitter work for large murals?',
    a: 'The Poster Splitter calculates how many Letter, A4, or Tabloid sheets are needed to reproduce your reference image at wall size. Each printed sheet includes a 0.5-inch dashed overlap margin and corner cut ticks, plus a cover page diagram showing the sheet assembly order.',
  },
  {
    q: 'What is included in the 30-Day Grid Drawing Challenge?',
    a: 'A structured 30-day curriculum progressing from fundamental forms (spheres, cubes, contour mugs) to complex textures, animal studies, and full Renaissance master studies. You can track your daily streak and claim a printable Certificate of Completion.',
  },
  {
    q: 'Do you offer student and educator discounts?',
    a: 'Yes! We offer 50% off monthly and yearly Pro plans for students and teachers with a verified academic email address (.edu or campus domain).',
  },
];

export const FAQModal: React.FC<FAQModalProps> = ({ isOpen, onClose }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-xl overflow-hidden bg-white transition-colors"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <span>{faq.q}</span>
                {openIdx === idx ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openIdx === idx && (
                <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3 bg-slate-50/50">
                  {faq.a}
                </div>
              )}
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
