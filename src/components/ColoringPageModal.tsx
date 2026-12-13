import React, { useState, useEffect, useRef } from 'react';
import { X, Layers, Download, Sparkles, Check } from 'lucide-react';
import { UserSubscription, ColoringPageConfig } from '../types';
import { processColoringPage } from '../utils/imageProcessing';
import jsPDF from 'jspdf';

interface ColoringPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
}

export const ColoringPageModal: React.FC<ColoringPageModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [threshold, setThreshold] = useState<number>(35);
  const [lineThickness, setLineThickness] = useState<number>(2);
  const [invertColors, setInvertColors] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const processedCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
    if (!sourceCanvas) return;

    setIsProcessing(true);
    setTimeout(() => {
      const config: ColoringPageConfig = {
        threshold,
        lineThickness,
        detailLevel: 'balanced',
        invertColors,
      };

      const result = processColoringPage(sourceCanvas, config);
      processedCanvasRef.current = result;

      if (previewCanvasRef.current) {
        previewCanvasRef.current.width = result.width;
        previewCanvasRef.current.height = result.height;
        const ctx = previewCanvasRef.current.getContext('2d');
        if (ctx) {
          ctx.drawImage(result, 0, 0);
        }
      }
      setIsProcessing(false);
    }, 40);
  }, [isOpen, threshold, lineThickness, invertColors]);

  if (!isOpen) return null;

  const handleDownloadPDF = () => {
    if (!isPro) {
      onOpenPricing();
      return;
    }
    const canvas = processedCanvasRef.current;
    if (!canvas) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'in',
      format: [8.5, 11],
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('TheGridMaker – Line Art Coloring Page', 0.75, 0.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Print on heavy paper or cardstock for colored pencils, ink, or watercolors.', 0.75, 1.05);

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const targetW = 7.0;
    const targetH = targetW * (canvas.height / canvas.width);
    doc.addImage(imgData, 'JPEG', 0.75, 1.3, targetW, Math.min(8.5, targetH));

    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Created with TheGridMaker • 100% Privacy-First In-Browser Processing', 0.75, 10.5);

    doc.save('TheGridMaker_ColoringPage.pdf');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleDownloadPNG = () => {
    const canvas = processedCanvasRef.current;
    if (!canvas) return;

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'TheGridMaker_ColoringPage.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Coloring Page Line Art Generator</h2>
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
            {/* Controls */}
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Line Sensitivity Threshold</span>
                  <span className="font-mono text-slate-600">{threshold}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  value={threshold}
                  onChange={(e) => setThreshold(parseInt(e.target.value, 10))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                  <span>Dense Details (10)</span>
                  <span>Balanced</span>
                  <span>Bold Outlines (80)</span>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invertColors}
                    onChange={(e) => setInvertColors(e.target.checked)}
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                  <span>Invert colors (Chalk on blackboard style)</span>
                </label>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-800">Technique Tip:</span>
                <p>
                  Use higher threshold values for bold cartoon/character coloring books, and lower
                  values for intricate botanical and architectural line illustrations.
                </p>
              </div>
            </div>

            {/* Preview */}
            <div className="flex flex-col items-center justify-center p-3 bg-slate-100 rounded-lg border border-slate-200">
              {isProcessing ? (
                <div className="py-20 text-xs text-slate-500">Extracting ink contours...</div>
              ) : (
                <div className="w-full h-full max-h-[300px] flex items-center justify-center overflow-hidden">
                  <canvas
                    ref={previewCanvasRef}
                    className="max-w-full max-h-[280px] object-contain shadow-sm border border-slate-300 rounded bg-white"
                  />
                </div>
              )}
              <span className="text-[11px] text-slate-500 font-mono mt-2">
                Live Line-Art Preview
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {success ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Downloaded Coloring Page PDF!
              </span>
            ) : (
              <span>Export as Print-Ready Letter PDF or lossless PNG</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPNG}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
            >
              Export PNG
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Printable PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
