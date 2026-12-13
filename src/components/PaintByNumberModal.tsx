import React, { useState, useEffect, useRef } from 'react';
import { X, Palette, Download, Sparkles, Check, Eye } from 'lucide-react';
import { UserSubscription, PaintByNumberConfig } from '../types';
import { processPaintByNumber } from '../utils/imageProcessing';
import jsPDF from 'jspdf';

interface PaintByNumberModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
}

export const PaintByNumberModal: React.FC<PaintByNumberModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [colorCount, setColorCount] = useState<number>(14);
  const [showNumbers, setShowNumbers] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activePreview, setActivePreview] = useState<'template' | 'palette'>('template');
  const [success, setSuccess] = useState<boolean>(false);

  const [palette, setPalette] = useState<
    { index: number; r: number; g: number; b: number; hex: string; count: number }[]
  >([]);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const processedTemplateRef = useRef<HTMLCanvasElement | null>(null);

  // Run processing on source canvas
  useEffect(() => {
    if (!isOpen) return;

    const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
    if (!sourceCanvas) return;

    setIsProcessing(true);
    // Allow UI to paint loading state
    setTimeout(() => {
      const config: PaintByNumberConfig = {
        colorCount,
        smoothing: 2,
        lineThickness: 1.5,
        showNumbers,
        paletteType: 'auto',
      };

      const result = processPaintByNumber(sourceCanvas, config);
      processedTemplateRef.current = result.templateCanvas;
      setPalette(result.palette);

      // Render to preview canvas
      if (previewCanvasRef.current) {
        previewCanvasRef.current.width = result.templateCanvas.width;
        previewCanvasRef.current.height = result.templateCanvas.height;
        const ctx = previewCanvasRef.current.getContext('2d');
        if (ctx) {
          ctx.drawImage(result.templateCanvas, 0, 0);
        }
      }
      setIsProcessing(false);
    }, 50);
  }, [isOpen, colorCount, showNumbers]);

  if (!isOpen) return null;

  // Download printable PDF with template page + color key legend
  const handleDownloadPDF = () => {
    if (!isPro) {
      onOpenPricing();
      return;
    }
    const templateCanvas = processedTemplateRef.current;
    if (!templateCanvas) return;

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'in',
      format: [11, 8.5],
    });

    // Page 1: Numbered Template
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('TheGridMaker – Paint-by-Number Template', 0.6, 0.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Palette Size: ${palette.length} Colors • Fill each numbered region with corresponding swatch`, 0.6, 1.1);

    const imgData = templateCanvas.toDataURL('image/jpeg', 0.95);
    doc.addImage(imgData, 'JPEG', 0.6, 1.3, 9.8, 6.4);

    // Page 2: Color Swatch Key & Legend
    doc.addPage([11, 8.5]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text('TheGridMaker – Paint-by-Number Color Key & Swatches', 0.6, 1.0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text('Mix acrylics, oils, or watercolors to match these hex values and RGB ratios:', 0.6, 1.4);

    // Grid of swatches (4 columns x rows)
    const swatchesPerRow = 4;
    const swatchW = 2.2;
    const swatchH = 0.9;
    const startX = 0.6;
    const startY = 1.8;

    palette.forEach((color, idx) => {
      const c = idx % swatchesPerRow;
      const r = Math.floor(idx / swatchesPerRow);
      const x = startX + c * 2.5;
      const y = startY + r * 1.1;

      // Color Box
      doc.setFillColor(color.r, color.g, color.b);
      doc.rect(x, y, 0.7, 0.7, 'F');
      doc.setDrawColor(148, 163, 184);
      doc.rect(x, y, 0.7, 0.7);

      // Label info
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(`#${color.index}`, x + 0.85, y + 0.25);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`HEX: ${color.hex.toUpperCase()}`, x + 0.85, y + 0.45);
      doc.text(`RGB(${color.r}, ${color.g}, ${color.b})`, x + 0.85, y + 0.62);
    });

    doc.save('TheGridMaker_PaintByNumber_Package.pdf');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Paint-by-Number Template Generator</h2>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Controls */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Color Palette Size</span>
                  <span className="font-mono text-slate-600">{colorCount} Colors</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="24"
                  value={colorCount}
                  onChange={(e) => setColorCount(parseInt(e.target.value, 10))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                  <span>8 (Simple & Bold)</span>
                  <span>14 (Balanced)</span>
                  <span>24 (Photorealistic)</span>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showNumbers}
                    onChange={(e) => setShowNumbers(e.target.checked)}
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                  <span>Display numbered labels in regions</span>
                </label>
              </div>

              {/* Color Swatch Key Preview */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Generated Palette ({palette.length} Colors)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1">
                  {palette.map((c) => (
                    <div
                      key={c.index}
                      className="flex items-center gap-2 p-1.5 rounded bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div
                        className="w-5 h-5 rounded border border-slate-300 shrink-0 shadow-xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div className="overflow-hidden">
                        <span className="font-bold text-slate-900 font-mono text-[11px]">
                          #{c.index}
                        </span>
                        <span className="block text-[10px] text-slate-500 font-mono uppercase truncate">
                          {c.hex}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Live Canvas Preview */}
            <div className="flex flex-col items-center justify-center p-3 bg-slate-100 rounded-lg border border-slate-200">
              {isProcessing ? (
                <div className="py-20 text-xs text-slate-500">Clustering colors & regions...</div>
              ) : (
                <div className="w-full h-full max-h-[320px] flex items-center justify-center overflow-hidden">
                  <canvas
                    ref={previewCanvasRef}
                    className="max-w-full max-h-[300px] object-contain shadow-sm border border-slate-300 rounded bg-white"
                  />
                </div>
              )}
              <span className="text-[11px] text-slate-500 font-mono mt-2">
                Preview of Numbered Canvas Template
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {success ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Downloaded PDF Package with Template & Color Key!
              </span>
            ) : (
              <span>Includes Template Page + Color Swatches Palette PDF</span>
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
              onClick={handleDownloadPDF}
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Printable Template & Key (PDF)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
