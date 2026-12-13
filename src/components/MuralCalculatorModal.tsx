import React, { useState } from 'react';
import { X, Sparkles, AlertTriangle, CheckCircle2, Ruler, Copy, Check } from 'lucide-react';
import { calculateMuralScale } from '../utils/gridCalculations';

interface MuralCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MuralCalculatorModal: React.FC<MuralCalculatorModalProps> = ({ isOpen, onClose }) => {
  const [unit, setUnit] = useState<'inches' | 'cm' | 'feet'>('feet');
  const [refWidth, setRefWidth] = useState<number>(12); // e.g. 12 inches
  const [refHeight, setRefHeight] = useState<number>(9); // 9 inches
  const [wallWidth, setWallWidth] = useState<number>(20); // 20 feet
  const [wallHeight, setWallHeight] = useState<number>(15); // 15 feet
  const [gridCols, setGridCols] = useState<number>(10);
  const [gridRows, setGridRows] = useState<number>(10);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  // Convert wall to inches for standardized calculation if unit is feet/cm
  const wallWidthInches = unit === 'feet' ? wallWidth * 12 : unit === 'cm' ? wallWidth / 2.54 : wallWidth;
  const wallHeightInches = unit === 'feet' ? wallHeight * 12 : unit === 'cm' ? wallHeight / 2.54 : wallHeight;

  const result = calculateMuralScale(refWidth, refHeight, wallWidthInches, wallHeightInches, gridCols, gridRows);

  const cellWallWidthFeet = (result.gridCellWallSize.width / 12).toFixed(2);
  const cellWallHeightFeet = (result.gridCellWallSize.height / 12).toFixed(2);
  const cellWallWidthCm = (result.gridCellWallSize.width * 2.54).toFixed(1);
  const cellWallHeightCm = (result.gridCellWallSize.height * 2.54).toFixed(1);

  const handleCopyNotes = () => {
    const text = `TheGridMaker Mural Scaling Specs:
Reference Sketch: ${refWidth}" × ${refHeight}" (Aspect ${result.referenceAspectRatio.toFixed(2)})
Target Wall: ${wallWidth} × ${wallHeight} ${unit} (Scale Factor: ${result.scaleFactor.toFixed(1)}x)
Grid Matrix: ${gridCols} columns × ${gridRows} rows (${gridCols * gridRows} total cells)
Chalk Line Spacing on Wall:
- Horizontal interval: ${cellWallWidthFeet} ft (${cellWallWidthCm} cm)
- Vertical interval: ${cellWallHeightFeet} ft (${cellWallHeightCm} cm)
Aspect Ratio Status: ${result.aspectRatioMismatch ? 'Warning: Cropping or letterboxing required' : 'Perfect Match'}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Mural & Large Scale Wall Calculator</h2>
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
            Translate small sketchbook drawings into monumental wall murals and canvases with exact
            chalk line measurements and aspect ratio verification.
          </p>

          {/* Unit selection */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Wall Measurement Unit:</span>
            <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
              {(['feet', 'inches', 'cm'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    unit === u
                      ? 'bg-slate-900 text-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {u.charAt(0).toUpperCase() + u.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Dimensions Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reference Sketch */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
                1. Reference Sketch (Inches)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Width (in)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={refWidth}
                    onChange={(e) => setRefWidth(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-full text-xs font-mono p-2 border border-slate-300 rounded focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Height (in)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={refHeight}
                    onChange={(e) => setRefHeight(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-full text-xs font-mono p-2 border border-slate-300 rounded focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Target Wall / Canvas */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
                2. Target Wall ({unit})
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Width ({unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={wallWidth}
                    onChange={(e) => setWallWidth(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-full text-xs font-mono p-2 border border-slate-300 rounded focus:ring-1 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Height ({unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={wallHeight}
                    onChange={(e) => setWallHeight(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-full text-xs font-mono p-2 border border-slate-300 rounded focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Grid Division Count */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Grid Columns ({gridCols})
              </label>
              <input
                type="range"
                min="4"
                max="30"
                value={gridCols}
                onChange={(e) => setGridCols(parseInt(e.target.value, 10))}
                className="w-full accent-slate-900 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Grid Rows ({gridRows})
              </label>
              <input
                type="range"
                min="4"
                max="30"
                value={gridRows}
                onChange={(e) => setGridRows(parseInt(e.target.value, 10))}
                className="w-full accent-slate-900 cursor-pointer"
              />
            </div>
          </div>

          {/* Aspect Ratio Warning or Pass */}
          {result.aspectRatioMismatch ? (
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Aspect Ratio Mismatch:</span> Your sketch aspect ratio (
                {result.referenceAspectRatio.toFixed(2)}) differs from the wall (
                {result.wallAspectRatio.toFixed(2)}). Either crop your reference drawing or adjust
                margins on the wall to avoid distortion!
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Perfect Proportions:</strong> Sketch and wall aspect ratios match (
                {result.referenceAspectRatio.toFixed(2)}:1).
              </span>
            </div>
          )}

          {/* Result Chalk Measurements Card */}
          <div className="p-4 bg-slate-900 text-white rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-amber-400" />
                <span>Wall Chalk Line Spacing</span>
              </span>
              <span className="text-xs font-mono text-amber-400">
                Scale: {result.scaleFactor.toFixed(1)}× magnification
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1 font-mono">
              <div className="p-3 bg-slate-800 rounded border border-slate-700">
                <span className="text-[11px] text-slate-400 block font-sans">
                  Chalk Vertical Lines (Width per cell)
                </span>
                <span className="text-base font-bold text-white block">
                  {cellWallWidthFeet} ft ({cellWallWidthCm} cm)
                </span>
                <span className="text-[10px] text-slate-400 font-sans block mt-0.5">
                  Snap every {result.gridCellWallSize.width.toFixed(1)} inches
                </span>
              </div>

              <div className="p-3 bg-slate-800 rounded border border-slate-700">
                <span className="text-[11px] text-slate-400 block font-sans">
                  Chalk Horizontal Lines (Height per cell)
                </span>
                <span className="text-base font-bold text-white block">
                  {cellWallHeightFeet} ft ({cellWallHeightCm} cm)
                </span>
                <span className="text-[10px] text-slate-400 font-sans block mt-0.5">
                  Snap every {result.gridCellWallSize.height.toFixed(1)} inches
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={handleCopyNotes}
            className="text-xs font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1.5"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Specs for Contractor / Assistant</span>
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
