import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Grid2x2,
  RotateCcw,
  X,
} from 'lucide-react';
import { getA1Label } from '../utils/gridCalculations';
import { drawMagnifiedCellLoupe } from '../utils/imageProcessing';

interface CellSpotlightLoupeProps {
  activeCell: { col: number; row: number };
  cols: number;
  rows: number;
  completedLabels: string[];
  sourceCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  renderVersion: number;
  onStepCell: (direction: 'prev' | 'next') => void;
  onToggleComplete: (label: string, advanceOnComplete: boolean) => void;
  onClearProgress: () => void;
  onExitSpotlight: () => void;
}

export const CellSpotlightLoupe: React.FC<CellSpotlightLoupeProps> = ({
  activeCell,
  cols,
  rows,
  completedLabels,
  sourceCanvasRef,
  renderVersion,
  onStepCell,
  onToggleComplete,
  onClearProgress,
  onExitSpotlight,
}) => {
  const loupeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showSubGrid, setShowSubGrid] = useState<boolean>(true);

  const activeLabel = getA1Label(activeCell.col, activeCell.row);
  const isCompleted = completedLabels.includes(activeLabel);
  const totalCells = cols * rows;
  const completedCount = completedLabels.length;

  useEffect(() => {
    const loupe = loupeCanvasRef.current;
    const source = sourceCanvasRef.current;
    if (!loupe || !source) return;

    drawMagnifiedCellLoupe(
      loupe,
      source,
      activeCell.col,
      activeCell.row,
      cols,
      rows,
      showSubGrid
    );
  }, [activeCell, cols, rows, showSubGrid, sourceCanvasRef, renderVersion]);

  return (
    <div
      data-testid="cell-spotlight-loupe"
      className="bg-white border border-slate-300 rounded-xl shadow-lg p-3.5 w-full max-w-[300px] space-y-3"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-sm font-bold text-slate-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
            {activeLabel}
          </span>
          <span className="text-xs text-slate-600 font-mono tabular-nums truncate">
            {completedCount}/{totalCells} drawn
          </span>
        </div>

        <button
          onClick={onExitSpotlight}
          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors shrink-0"
          aria-label="Exit cell spotlight mode"
          title="Exit Spotlight"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Magnified Cell Viewport */}
      <div className="flex items-center justify-center bg-slate-100 border border-slate-200 rounded-lg p-2 min-h-[140px]">
        <canvas
          ref={loupeCanvasRef}
          data-testid="cell-loupe-canvas"
          className="rounded shadow-xs border border-slate-300 bg-white max-h-[210px] w-auto object-contain"
        />
      </div>

      {/* Sub-grid & Navigation Controls */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <button
          onClick={() => setShowSubGrid((s) => !s)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-medium transition-colors whitespace-nowrap shrink-0 ${
            showSubGrid
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
          aria-pressed={showSubGrid}
        >
          <Grid2x2 className="w-3.5 h-3.5" />
          <span>2×2 Sub-Grid</span>
        </button>

        <div className="flex items-center border border-slate-200 rounded-md divide-x divide-slate-200 bg-white shrink-0">
          <button
            onClick={() => onStepCell('prev')}
            className="p-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Previous cell"
            title="Previous cell"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onStepCell('next')}
            className="p-1.5 text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Next cell"
            title="Next cell"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Action: Mark Done & Advance */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onToggleComplete(activeLabel, !isCompleted)}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            isCompleted
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isCompleted ? `Unmark ${activeLabel}` : `Mark ${activeLabel} Done & Next`}</span>
        </button>

        {completedCount > 0 && (
          <button
            onClick={onClearProgress}
            className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
            title="Clear completed cells"
            aria-label="Clear completed cells"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-[11px] text-slate-500 leading-snug">
        Click any cell on the canvas or use arrow keys to step square-by-square.
      </p>
    </div>
  );
};
