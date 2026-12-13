import React, { useState } from 'react';
import { X, BookOpen, Download, Sparkles, Check, Plus, Folder } from 'lucide-react';
import { UserSubscription } from '../types';
import { WORKSHEET_PACKS, WorksheetPack, generateWorksheetPDF } from '../utils/worksheetGenerator';

interface WorksheetLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
}

export const WorksheetLibraryModal: React.FC<WorksheetLibraryModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [activeTab, setActiveTab] = useState<'packs' | 'custom'>('packs');
  const [selectedPack, setSelectedPack] = useState<WorksheetPack>(WORKSHEET_PACKS[0]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // Custom Worksheet state
  const [customTitle, setCustomTitle] = useState<string>('Still Life & Proportion Practice');
  const [studentName, setStudentName] = useState<string>('');
  const [customCols, setCustomCols] = useState<number>(5);
  const [customRows, setCustomRows] = useState<number>(5);
  const [customTip, setCustomTip] = useState<string>(
    'Trace outer silhouette landmarks first, then shade form values cell by cell.'
  );

  if (!isOpen) return null;

  const handleDownloadPackWorksheet = async (item: { title: string; cols: number; rows: number; tip: string }) => {
    if (!isPro) {
      onOpenPricing();
      return;
    }

    setIsGenerating(true);
    try {
      const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
      await generateWorksheetPDF({
        title: item.title,
        cols: item.cols,
        rows: item.rows,
        tip: item.tip,
        referenceCanvas: sourceCanvas || undefined,
      });
      setDownloadSuccess(item.title);
      setTimeout(() => setDownloadSuccess(null), 3000);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCustomWorksheet = async () => {
    if (!isPro) {
      onOpenPricing();
      return;
    }

    setIsGenerating(true);
    try {
      const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
      await generateWorksheetPDF({
        title: customTitle || 'Custom Grid Study',
        studentName,
        cols: customCols,
        rows: customRows,
        tip: customTip,
        referenceCanvas: sourceCanvas || undefined,
      });
      setDownloadSuccess(customTitle);
      setTimeout(() => setDownloadSuccess(null), 3000);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Grid Drawing Worksheets & Lesson Library</h2>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Pro
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-200 px-6 text-xs font-semibold bg-white">
          <button
            onClick={() => setActiveTab('packs')}
            className={`py-3 border-b-2 mr-6 transition-colors ${
              activeTab === 'packs'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            12 Themed Worksheet Packs (100+ Lessons)
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'custom'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Custom Worksheet Maker</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'packs' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left: Pack selector */}
              <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-2 border-r border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">
                  Theme Collections
                </span>
                {WORKSHEET_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    onClick={() => setSelectedPack(pack)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                      selectedPack.id === pack.id
                        ? 'border-slate-900 bg-slate-900 text-white font-medium'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-semibold">{pack.title}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                          selectedPack.id === pack.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {pack.count} PDFs
                      </span>
                    </div>
                    <p
                      className={`text-[11px] truncate ${
                        selectedPack.id === pack.id ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {pack.difficulty} • {pack.theme}
                    </p>
                  </button>
                ))}
              </div>

              {/* Right: Selected pack details and downloadable worksheets */}
              <div className="md:col-span-2 space-y-4">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-base font-bold text-slate-900">{selectedPack.title}</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      Level: {selectedPack.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-3">{selectedPack.description}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Includes formatted header with student name, date, top gridded reference, and
                    bottom drawing grid.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide block">
                    Available Worksheets in Pack:
                  </span>
                  {selectedPack.sampleWorksheets.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                        <p className="text-[11px] text-slate-500">
                          Grid: {item.cols}×{item.rows} cells • {item.tip}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDownloadPackWorksheet(item)}
                        disabled={isGenerating}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md transition-colors flex items-center gap-1.5 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Print PDF</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Custom Worksheet Maker */
            <div className="max-w-xl mx-auto space-y-5">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600">
                <span className="font-bold text-slate-900 block mb-1">Custom Teacher & Student Worksheets:</span>
                Uses your currently active reference image from the canvas! Set custom grid rows/cols,
                rubrics, and download a ready-to-print 8.5" × 11" PDF.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Worksheet Subject / Project Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Student Name (or leave blank for class prints)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maya Chen"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Columns ({customCols})
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={customCols}
                    onChange={(e) => setCustomCols(parseInt(e.target.value, 10))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rows ({customRows})
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    value={customRows}
                    onChange={(e) => setCustomRows(parseInt(e.target.value, 10))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technique Tip or Assignment Prompt
                </label>
                <textarea
                  rows={2}
                  value={customTip}
                  onChange={(e) => setCustomTip(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <button
                onClick={handleGenerateCustomWorksheet}
                disabled={isGenerating}
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download Custom Drawing Worksheet (PDF)</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {downloadSuccess ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Downloaded "{downloadSuccess}" PDF!
              </span>
            ) : (
              <span>Ready for high-resolution laser and inkjet printing</span>
            )}
          </div>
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
