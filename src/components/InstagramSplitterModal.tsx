import React, { useState, useEffect } from 'react';
import { X, Download, Archive, Info, Sparkles, Check } from 'lucide-react';
import { UserSubscription } from '../types';
import { createInstagramTiles, downloadInstagramZip } from '../utils/imageProcessing';

interface InstagramSplitterModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
}

export const InstagramSplitterModal: React.FC<InstagramSplitterModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onOpenPricing,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [cols, setCols] = useState<number>(3);
  const [rows, setRows] = useState<number>(3);
  const [tiles, setTiles] = useState<{ index: number; dataUrl: string; blob: Blob }[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  // Generate tiles whenever cols/rows change and modal is open
  useEffect(() => {
    if (!isOpen) return;

    const sourceCanvas = document.querySelector('canvas[data-testid="grid-canvas"]') as HTMLCanvasElement;
    if (!sourceCanvas) return;

    setIsProcessing(true);
    createInstagramTiles(sourceCanvas, cols, rows).then((generated) => {
      setTiles(generated);
      setIsProcessing(false);
    });
  }, [isOpen, cols, rows]);

  if (!isOpen) return null;

  const handleDownloadZip = async () => {
    if (tiles.length === 0) return;
    setIsProcessing(true);
    await downloadInstagramZip(tiles);
    setIsProcessing(false);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDownloadSingleTile = (tile: { index: number; dataUrl: string }) => {
    const a = document.createElement('a');
    a.href = tile.dataUrl;
    a.download = `TheGridMaker_Instagram_Tile_${tile.index.toString().padStart(2, '0')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Instagram Grid & Carousel Splitter</h2>
            <p className="text-xs text-slate-500">
              Split reference artwork into seamless profile grid tiles and carousel posts.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Preset Layout Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
              Split Format
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => {
                  setCols(3);
                  setRows(3);
                }}
                className={`py-2 px-3 text-xs font-medium rounded-lg border text-left transition-colors ${
                  cols === 3 && rows === 3
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">3×3 Profile Grid</div>
                <div className="text-[11px] opacity-80">9 Square Tiles (Free)</div>
              </button>

              <button
                onClick={() => {
                  setCols(3);
                  setRows(2);
                }}
                className={`py-2 px-3 text-xs font-medium rounded-lg border text-left transition-colors ${
                  cols === 3 && rows === 2
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">3×2 Header Grid</div>
                <div className="text-[11px] opacity-80">6 Tiles (Free)</div>
              </button>

              <button
                onClick={() => {
                  setCols(3);
                  setRows(1);
                }}
                className={`py-2 px-3 text-xs font-medium rounded-lg border text-left transition-colors ${
                  cols === 3 && rows === 1
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold">3×1 Panorama Row</div>
                <div className="text-[11px] opacity-80">3 Slices (Free)</div>
              </button>

              <button
                onClick={() => {
                  if (!isPro) {
                    onOpenPricing();
                  } else {
                    setCols(3);
                    setRows(4);
                  }
                }}
                className={`py-2 px-3 text-xs font-medium rounded-lg border text-left transition-colors ${
                  cols === 3 && rows === 4
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>3×4 Extended</span>
                  <Sparkles className="w-3 h-3 text-amber-500" />
                </div>
                <div className="text-[11px] text-amber-600 font-semibold">12 Tiles (Pro)</div>
              </button>
            </div>
          </div>

          {/* Posting Order Tip Banner */}
          <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Smart Posting Order Tip:</span> Instagram arranges new
              posts at the top-left of your profile grid. To assemble the puzzle correctly on your
              profile, publish your tiles in <strong>reverse order</strong> (starting from Tile #
              {tiles.length} up to Tile #1)!
            </div>
          </div>

          {/* Tiles Visual Matrix Preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Tile Preview ({tiles.length} Tiles)
              </label>
              <span className="text-xs text-slate-500 font-mono">
                Click any tile to download individually
              </span>
            </div>

            {isProcessing ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Slicing tiles on your device...
              </div>
            ) : (
              <div
                className="grid gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                }}
              >
                {tiles.map((tile) => (
                  <div
                    key={tile.index}
                    onClick={() => handleDownloadSingleTile(tile)}
                    className="relative group rounded overflow-hidden shadow-sm border border-slate-300 cursor-pointer bg-white aspect-square"
                  >
                    <img
                      src={tile.dataUrl}
                      alt={`Instagram tile ${tile.index}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute top-1.5 left-1.5 bg-slate-900/80 text-white font-mono text-[10px] px-1.5 py-0.5 rounded shadow">
                      #{tile.index}
                    </div>
                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Download className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-500">
            {downloadSuccess ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="w-4 h-4" /> Downloaded ZIP archive!
              </span>
            ) : (
              <span>All tiles generated in-browser via Canvas API.</span>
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
              onClick={handleDownloadZip}
              disabled={tiles.length === 0 || isProcessing}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Archive className="w-4 h-4" />
              <span>Download All Tiles (.ZIP)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
