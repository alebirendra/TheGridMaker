import React, { useState, useEffect, useRef } from 'react';
import { X, Sliders, Download, Sparkles, Check } from 'lucide-react';
import { UserSubscription, PerspectiveConfig } from '../types';
import { drawPerspectiveGrid } from '../utils/imageProcessing';

interface PerspectiveGridModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
}

export const PerspectiveGridModal: React.FC<PerspectiveGridModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [type, setType] = useState<PerspectiveConfig['type']>('2-point');
  const [horizonY, setHorizonY] = useState<number>(45);
  const [vp1X, setVp1X] = useState<number>(15);
  const [vp2X, setVp2X] = useState<number>(85);
  const [vp3Y, setVp3Y] = useState<number>(95);
  const [density, setDensity] = useState<number>(14);
  const [lineColor, setLineColor] = useState<string>('#06b6d4'); // electric cyan
  const [opacity, setOpacity] = useState<number>(0.8);
  const [transparentBackground, setTransparentBackground] = useState<boolean>(true);
  const [success, setSuccess] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 800;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);
    if (!transparentBackground) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }

    const config: PerspectiveConfig = {
      type,
      horizonY,
      vp1X,
      vp2X,
      vp3Y,
      density,
      lineColor,
      opacity,
    };

    drawPerspectiveGrid(ctx, w, h, config);
  }, [isOpen, type, horizonY, vp1X, vp2X, vp3Y, density, lineColor, opacity, transparentBackground]);

  if (!isOpen) return null;

  const handleExportPNG = () => {
    if (!isPro) {
      onOpenPricing();
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `TheGridMaker_Perspective_${type}_Procreate_Layer.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Perspective Grid Generator</h2>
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
            {/* Left Controls */}
            <div className="space-y-4">
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Perspective Model
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['1-point', '2-point', '3-point'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                        type === t
                          ? 'border-slate-900 bg-slate-900 text-white font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {t === '1-point' ? '1-Point' : t === '2-point' ? '2-Point' : '3-Point Bird'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Horizon Height */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Horizon Line (Eye Level)</span>
                  <span className="font-mono text-slate-600">{horizonY}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={horizonY}
                  onChange={(e) => setHorizonY(parseInt(e.target.value, 10))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* Vanishing Points */}
              {type !== '1-point' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Left VP ({vp1X}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={vp1X}
                      onChange={(e) => setVp1X(parseInt(e.target.value, 10))}
                      className="w-full accent-slate-900 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Right VP ({vp2X}%)
                    </label>
                    <input
                      type="range"
                      min="55"
                      max="100"
                      value={vp2X}
                      onChange={(e) => setVp2X(parseInt(e.target.value, 10))}
                      className="w-full accent-slate-900 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {type === '3-point' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Vertical VP Nadir</span>
                    <span className="font-mono text-slate-600">{vp3Y}%</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="100"
                    value={vp3Y}
                    onChange={(e) => setVp3Y(parseInt(e.target.value, 10))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
              )}

              {/* Density & Color */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Grid Density ({density})
                  </label>
                  <input
                    type="range"
                    min="6"
                    max="24"
                    value={density}
                    onChange={(e) => setDensity(parseInt(e.target.value, 10))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Line Color
                  </label>
                  <div className="flex items-center gap-2">
                    {['#06b6d4', '#ef4444', '#10b981', '#f59e0b', '#0f172a'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setLineColor(c)}
                        className={`w-6 h-6 rounded-full border ${
                          lineColor === c ? 'ring-2 ring-slate-900' : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={transparentBackground}
                    onChange={(e) => setTransparentBackground(e.target.checked)}
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                  <span>Transparent background (Ideal for Procreate & Photoshop layers)</span>
                </label>
              </div>
            </div>

            {/* Right Preview */}
            <div className="flex flex-col items-center justify-center p-3 bg-slate-900/10 rounded-lg border border-slate-200">
              <div
                className={`w-full h-full max-h-[300px] flex items-center justify-center overflow-hidden rounded border border-slate-300 shadow-sm ${
                  transparentBackground
                    ? 'bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%),linear-gradient(-45deg,#f1f5f9_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f1f5f9_75%),linear-gradient(-45deg,transparent_75%,#f1f5f9_75%)] bg-[size:16px_16px] bg-[#ffffff]'
                    : 'bg-white'
                }`}
              >
                <canvas ref={canvasRef} className="max-w-full max-h-[280px] object-contain" />
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-2">
                Live Perspective Matrix Preview
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {success ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Downloaded Transparent PNG Layer!
              </span>
            ) : (
              <span>Export as transparent overlay for digital illustration apps</span>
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
              onClick={handleExportPNG}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Transparent PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
