import React, { useState } from 'react';
import { X, Printer, Sparkles, Check, HelpCircle, Layers } from 'lucide-react';
import { UserSubscription, PosterConfig, GridConfig } from '../types';
import { calculatePosterSheets, PAPER_SIZES } from '../utils/gridCalculations';
import { generatePosterPDF } from '../utils/imageProcessing';

interface PosterSplitterModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
  gridConfig: GridConfig;
}

export const PosterSplitterModal: React.FC<PosterSplitterModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
  gridConfig,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [targetWidthInches, setTargetWidthInches] = useState<number>(34);
  const [paperSize, setPaperSize] = useState<PosterConfig['paperSize']>('letter');
  const [overlapMarginInches, setOverlapMarginInches] = useState<number>(0.5);
  const [includeCutTicks, setIncludeCutTicks] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  // Read current canvas dimensions
  const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
  const canvasW = sourceCanvas?.width || 1200;
  const canvasH = sourceCanvas?.height || 800;

  const layout = calculatePosterSheets(
    canvasW,
    canvasH,
    targetWidthInches,
    paperSize,
    overlapMarginInches,
    150
  );

  const handleGeneratePoster = async () => {
    if (!isPro) {
      onOpenPricing();
      return;
    }
    if (!sourceCanvas) return;

    setIsGenerating(true);
    try {
      const posterConfig: PosterConfig = {
        targetWidthInches,
        paperSize,
        overlapMarginInches,
        dpi: 150,
        includeCutTicks,
        includeGridContinuation: true,
        includeAssemblySheet: true,
        mirrorMode: false,
      };

      await generatePosterPDF(sourceCanvas, posterConfig, gridConfig);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Multi-Sheet Poster Splitter</h2>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <p className="text-xs text-slate-600">
            Print large-scale reference murals and canvas studies across regular home or classroom
            printers with overlap alignment guides, corner cut ticks, and a numbered assembly sheet.
          </p>

          {/* Target Physical Width */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Final Poster Width (Inches)</span>
              <span className="font-mono text-slate-600">
                {targetWidthInches}" (approx. {Math.round(targetWidthInches * 2.54)} cm)
              </span>
            </div>
            <input
              type="range"
              min="16"
              max="72"
              step="2"
              value={targetWidthInches}
              onChange={(e) => setTargetWidthInches(parseFloat(e.target.value))}
              className="w-full accent-slate-900 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
              <span>16" (Small)</span>
              <span>34" (Standard Poster)</span>
              <span>72" (Wall Sized)</span>
            </div>
          </div>

          {/* Paper Format */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Paper Size
              </label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PosterConfig['paperSize'])}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-slate-900 focus:outline-none font-medium bg-white"
              >
                <option value="letter">Letter (8.5" × 11")</option>
                <option value="a4">A4 (8.27" × 11.69")</option>
                <option value="legal">Legal (8.5" × 14")</option>
                <option value="tabloid">Tabloid (11" × 17")</option>
                <option value="a3">A3 (11.69" × 16.54")</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
                Overlap Margin
              </label>
              <select
                value={overlapMarginInches}
                onChange={(e) => setOverlapMarginInches(parseFloat(e.target.value))}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-slate-900 focus:outline-none font-medium bg-white"
              >
                <option value={0.25}>0.25" (Quarter-inch glue margin)</option>
                <option value={0.5}>0.50" (Half-inch recommended)</option>
                <option value={0.75}>0.75" (Generous overlap)</option>
              </select>
            </div>
          </div>

          {/* Sheet Matrix Calculated Summary */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              <span>Calculated Print Matrix</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Total Sheets</span>
                <span className="font-bold text-slate-900 font-mono text-sm">
                  {layout.totalSheets} Sheets ({layout.totalSheetsX} cols × {layout.totalSheetsY} rows)
                </span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Final Height</span>
                <span className="font-bold text-slate-900 font-mono text-sm">
                  {layout.targetHeightInches.toFixed(1)}" tall
                </span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-200 col-span-2 sm:col-span-1">
                <span className="text-slate-500 block text-[11px]">Assembly Guide</span>
                <span className="font-bold text-emerald-700 text-sm">Included in PDF</span>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCutTicks}
                onChange={(e) => setIncludeCutTicks(e.target.checked)}
                className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
              />
              <span>Include corner cut ticks and dashed overlap guides on each sheet</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {success ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Multi-page PDF downloaded!
              </span>
            ) : (
              <span>Renders high-res sheets directly to PDF</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleGeneratePoster}
              disabled={isGenerating}
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>{isGenerating ? 'Assembling PDF...' : 'Download Poster PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
