import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Upload,
  RotateCw,
  Sliders,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Sparkles,
  Layers,
  Crop as CropIcon,
  Tag,
  Palette,
  FileSpreadsheet,
  FlipHorizontal,
  FlipVertical,
  Scissors,
  Bookmark,
  Check,
  RefreshCw,
  FileDown,
  Crosshair,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  GridConfig,
  CropState,
  TransformState,
  UserSubscription,
  SavedGridSetup,
  ReferenceFilterState,
} from '../types';
import {
  drawGridOverlay,
  drawTransformedImage,
  applyReferenceFilters,
  drawCellSpotlightOverlay,
} from '../utils/imageProcessing';
import { SAMPLE_IMAGES } from '../utils/sampleImages';
import jsPDF from 'jspdf';
import {
  getA1Label,
  calculateSquareGridRows,
  calculateCenteredCrop,
  findCellAtPoint,
  getNextCellCoord,
} from '../utils/gridCalculations';
import { CellSpotlightLoupe } from './CellSpotlightLoupe';

interface CoreEditorProps {
  subscription: UserSubscription;
  onOpenPricing: () => void;
  onOpenPosterModal: () => void;
  onOpenPaintByNumberModal: () => void;
  onOpenColoringPageModal: () => void;
  onOpenPerspectiveModal: () => void;
  onOpenMuralModal: () => void;
  onOpenInstagramModal: () => void;
  savedGrids: SavedGridSetup[];
  onSaveGrid: (name: string, config: GridConfig) => void;
  onLoadGrid: (config: GridConfig) => void;
  onGridConfigChange?: (config: GridConfig) => void;
}

const DEFAULT_GRID_CONFIG: GridConfig = {
  rows: 6,
  columns: 6,
  lineColor: '#ef4444', // vibrant red for high contrast
  lineThickness: 2,
  opacity: 0.9,
  showLabels: true,
  labelColor: '#ffffff',
  labelSize: 14,
  showDiagonals: false,
  showCenterCross: false,
  showRuler: false,
  backgroundColor: '#ffffff',
  lockSquareCells: false,
};

const DEFAULT_FILTERS: ReferenceFilterState = {
  grayscale: false,
  valueLevels: 0,
  blur: 0,
  contrast: 100,
  brightness: 100,
  invert: false,
};

const DEFAULT_TRANSFORM: TransformState = {
  rotation: 0,
  straightenAngle: 0,
  flipH: false,
  flipV: false,
};

const DEFAULT_CROP: CropState = {
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  aspectRatio: 'free',
};

export const CoreEditor: React.FC<CoreEditorProps> = ({
  subscription,
  onOpenPricing,
  onOpenPosterModal,
  onOpenPaintByNumberModal,
  onOpenColoringPageModal,
  onOpenPerspectiveModal,
  onOpenMuralModal,
  onOpenInstagramModal,
  savedGrids,
  onSaveGrid,
  onLoadGrid,
  onGridConfigChange,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  // Canvas & Image State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 600,
  });
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState<string>('Classical Portrait Study');
  const [isBlankCanvasMode, setIsBlankCanvasMode] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [renderVersion, setRenderVersion] = useState<number>(0);

  // Editor controls state
  const [gridConfig, setGridConfig] = useState<GridConfig>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_draft_grid');
      return saved ? JSON.parse(saved) : DEFAULT_GRID_CONFIG;
    } catch {
      return DEFAULT_GRID_CONFIG;
    }
  });

  const [referenceFilters, setReferenceFilters] = useState<ReferenceFilterState>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_draft_filters');
      return saved ? JSON.parse(saved) : DEFAULT_FILTERS;
    } catch {
      return DEFAULT_FILTERS;
    }
  });

  const [transform, setTransform] = useState<TransformState>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_draft_transform');
      return saved ? JSON.parse(saved) : DEFAULT_TRANSFORM;
    } catch {
      return DEFAULT_TRANSFORM;
    }
  });

  const [crop, setCrop] = useState<CropState>(DEFAULT_CROP);
  const [activeTab, setActiveTab] = useState<'grid' | 'study' | 'transform' | 'labels' | 'export'>('grid');

  // Cell Spotlight & Progress Tracker State
  const [spotlightEnabled, setSpotlightEnabled] = useState<boolean>(false);
  const [activeCell, setActiveCell] = useState<{ col: number; row: number }>({ col: 0, row: 0 });
  const [completedCellsMap, setCompletedCellsMap] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_completed_cells');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Zoom state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [presetNameInput, setPresetNameInput] = useState<string>('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<boolean>(false);

  // Export settings
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [exportQuality, setExportQuality] = useState<number>(0.95);
  const [exportResolution, setExportResolution] = useState<'1600' | '4000' | 'original'>('1600');

  // History stack for undo/redo
  const historyRef = useRef<{ grid: GridConfig; transform: TransformState }[]>([]);
  const historyIndexRef = useRef<number>(-1);

  const pushHistory = useCallback((g: GridConfig, t: TransformState) => {
    const current = historyRef.current.slice(0, historyIndexRef.current + 1);
    current.push({ grid: { ...g }, transform: { ...t } });
    if (current.length > 20) current.shift();
    historyRef.current = current;
    historyIndexRef.current = current.length - 1;
  }, []);

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      const state = historyRef.current[historyIndexRef.current];
      setGridConfig(state.grid);
      setTransform(state.transform);
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++;
      const state = historyRef.current[historyIndexRef.current];
      setGridConfig(state.grid);
      setTransform(state.transform);
    }
  };

  const progressKey = `${isBlankCanvasMode ? 'blank' : imageName}_${gridConfig.columns}x${gridConfig.rows}`;
  const completedLabels = completedCellsMap[progressKey] || [];

  // Keep parent synced with live gridConfig
  useEffect(() => {
    onGridConfigChange?.(gridConfig);
  }, [gridConfig, onGridConfigChange]);

  // Clamp active cell if rows/cols shrink
  useEffect(() => {
    setActiveCell((prev) => ({
      col: Math.min(gridConfig.columns - 1, Math.max(0, prev.col)),
      row: Math.min(gridConfig.rows - 1, Math.max(0, prev.row)),
    }));
  }, [gridConfig.columns, gridConfig.rows]);

  // Helper to compute current effective canvas pixel dimensions
  const getEffectiveDimensions = useCallback(() => {
    if (isBlankCanvasMode || !imageElement) {
      return { width: 1200, height: 900 };
    }
    const imgWidth = imageElement.naturalWidth || imageElement.width || 1200;
    const imgHeight = imageElement.naturalHeight || imageElement.height || 800;
    const croppedW = Math.max(1, Math.round((crop.width / 100) * imgWidth));
    const croppedH = Math.max(1, Math.round((crop.height / 100) * imgHeight));
    const isRotatedQuarter = transform.rotation === 90 || transform.rotation === 270;
    return {
      width: isRotatedQuarter ? croppedH : croppedW,
      height: isRotatedQuarter ? croppedW : croppedH,
    };
  }, [isBlankCanvasMode, imageElement, crop.width, crop.height, transform.rotation]);

  // Track canvas viewport dimensions for exact fit-to-screen + zoom scaling
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [spotlightEnabled]);

  const effectiveDims = getEffectiveDimensions();
  const availW = Math.max(220, viewportSize.width - 32);
  const availH = Math.max(220, viewportSize.height - 32);
  const fitScale = Math.min(availW / effectiveDims.width, availH / effectiveDims.height, 1.25);
  const displayWidth = Math.max(120, Math.round(effectiveDims.width * fitScale * zoomLevel));
  const displayHeight = Math.max(120, Math.round(effectiveDims.height * fitScale * zoomLevel));

  // Enforce square cell rows automatically when lockSquareCells is active
  useEffect(() => {
    if (!gridConfig.lockSquareCells) return;
    const { width, height } = getEffectiveDimensions();
    const targetRows = calculateSquareGridRows(width, height, gridConfig.columns);
    if (targetRows !== gridConfig.rows) {
      setGridConfig((prev) => ({ ...prev, rows: targetRows }));
    }
  }, [gridConfig.lockSquareCells, gridConfig.columns, gridConfig.rows, getEffectiveDimensions]);

  // Keyboard shortcut listener (Ctrl/Cmd + Z & Spotlight arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (spotlightEnabled && !isInput) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActiveCell((prev) => getNextCellCoord(prev.col, prev.row, gridConfig.columns, gridConfig.rows, 'right'));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setActiveCell((prev) => getNextCellCoord(prev.col, prev.row, gridConfig.columns, gridConfig.rows, 'left'));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveCell((prev) => getNextCellCoord(prev.col, prev.row, gridConfig.columns, gridConfig.rows, 'down'));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveCell((prev) => getNextCellCoord(prev.col, prev.row, gridConfig.columns, gridConfig.rows, 'up'));
        } else if (e.key === 'Escape') {
          setSpotlightEnabled(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spotlightEnabled, gridConfig.columns, gridConfig.rows]);

  // Persist draft to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('thegridmaker_draft_grid', JSON.stringify(gridConfig));
      localStorage.setItem('thegridmaker_draft_transform', JSON.stringify(transform));
      localStorage.setItem('thegridmaker_draft_filters', JSON.stringify(referenceFilters));
      localStorage.setItem('thegridmaker_completed_cells', JSON.stringify(completedCellsMap));
    } catch {
      // ignore storage quota issues
    }
  }, [gridConfig, transform, referenceFilters, completedCellsMap]);

  // Load initial sample image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = SAMPLE_IMAGES[0].url;
    img.onload = () => {
      setImageElement(img);
      setImageName(SAMPLE_IMAGES[0].title);
      pushHistory(DEFAULT_GRID_CONFIG, DEFAULT_TRANSFORM);
    };
  }, [pushHistory]);

  // RENDER PIPELINE (Base pure gridded canvas)
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: renderW, height: renderH } = getEffectiveDimensions();
    canvas.width = renderW;
    canvas.height = renderH;

    if (isBlankCanvasMode || !imageElement) {
      ctx.fillStyle = gridConfig.backgroundColor || '#ffffff';
      ctx.fillRect(0, 0, renderW, renderH);
      drawGridOverlay(ctx, renderW, renderH, gridConfig);
      setRenderVersion((v) => v + 1);
      return;
    }

    ctx.clearRect(0, 0, renderW, renderH);

    // 1. Draw transformed/cropped image
    drawTransformedImage(ctx, imageElement, renderW, renderH, transform, crop);

    // 2. Apply Artist Reference Studio Filters (Grayscale, Value Posterizer, Squint Blur, Contrast)
    applyReferenceFilters(ctx, renderW, renderH, referenceFilters);

    // 3. Draw crisp grid overlay on top of filtered image
    drawGridOverlay(ctx, renderW, renderH, gridConfig);
    setRenderVersion((v) => v + 1);
  }, [imageElement, isBlankCanvasMode, gridConfig, transform, crop, referenceFilters, getEffectiveDimensions]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // RENDER SPOTLIGHT OVERLAY CANVAS (separate layer so exports stay untouched)
  useEffect(() => {
    const overlay = overlayCanvasRef.current;
    const base = canvasRef.current;
    if (!overlay || !base) return;
    overlay.width = base.width;
    overlay.height = base.height;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    drawCellSpotlightOverlay(
      ctx,
      overlay.width,
      overlay.height,
      gridConfig.columns,
      gridConfig.rows,
      activeCell,
      completedLabels,
      spotlightEnabled
    );
  }, [renderVersion, gridConfig.columns, gridConfig.rows, activeCell, completedLabels, spotlightEnabled]);

  // Shared local image loader (zero server upload guarantee)
  const loadImageFile = (file: File) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Unsupported file format. Please use PNG, JPG, WEBP, or GIF.');
      return;
    }
    setUploadError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setImageElement(img);
        setImageName(file.name);
        setIsBlankCanvasMode(false);
        setCrop(DEFAULT_CROP);
        setTransform(DEFAULT_TRANSFORM);
        pushHistory(gridConfig, DEFAULT_TRANSFORM);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    loadImageFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      loadImageFile(file);
    }
  };

  // Load sample image
  const selectSample = (sample: (typeof SAMPLE_IMAGES)[0]) => {
    setUploadError('');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = sample.url;
    img.onload = () => {
      setImageElement(img);
      setImageName(sample.title);
      setIsBlankCanvasMode(false);
      const nextGrid = {
        ...gridConfig,
        columns: sample.defaultCols,
        rows: gridConfig.lockSquareCells
          ? calculateSquareGridRows(img.naturalWidth || 1200, img.naturalHeight || 900, sample.defaultCols)
          : sample.defaultRows,
      };
      setGridConfig(nextGrid);
      setTransform(DEFAULT_TRANSFORM);
      setCrop(DEFAULT_CROP);
      pushHistory(nextGrid, DEFAULT_TRANSFORM);
    };
  };

  // Spotlight & cell completion handlers
  const handleOverlayClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const rect = overlay.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * overlay.width;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * overlay.height;
    const hit = findCellAtPoint(px, py, overlay.width, overlay.height, gridConfig.columns, gridConfig.rows);
    if (!hit) return;

    setActiveCell({ col: hit.col, row: hit.row });
    if (!spotlightEnabled) {
      setSpotlightEnabled(true);
    }
  };

  const handleStepCell = (direction: 'prev' | 'next') => {
    setActiveCell((prev) =>
      getNextCellCoord(prev.col, prev.row, gridConfig.columns, gridConfig.rows, direction)
    );
  };

  const handleToggleCellComplete = (label: string, advanceOnComplete: boolean) => {
    setCompletedCellsMap((prev) => {
      const existing = prev[progressKey] || [];
      const updated = existing.includes(label)
        ? existing.filter((l) => l !== label)
        : [...existing, label];
      return { ...prev, [progressKey]: updated };
    });

    if (advanceOnComplete) {
      handleStepCell('next');
    }
  };

  const handleClearProgress = () => {
    setCompletedCellsMap((prev) => {
      const next = { ...prev };
      delete next[progressKey];
      return next;
    });
  };

  // Export current canvas as PNG/JPEG
  const handleDownload = () => {
    if (exportResolution !== '1600' && !isPro) {
      onOpenPricing();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create export canvas matching target resolution
    const maxDimension =
      exportResolution === '1600' ? 1600 : exportResolution === '4000' ? 4000 : canvas.width;

    const scale = Math.min(1, maxDimension / Math.max(canvas.width, canvas.height));
    const targetW = Math.round(canvas.width * scale);
    const targetH = Math.round(canvas.height * scale);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = targetW;
    exportCanvas.height = targetH;
    const expCtx = exportCanvas.getContext('2d');
    if (!expCtx) return;

    expCtx.drawImage(canvas, 0, 0, targetW, targetH);

    const mime = exportFormat === 'png' ? 'image/png' : 'image/jpeg';
    exportCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const ext = exportFormat === 'png' ? 'png' : 'jpg';
        a.download = `TheGridMaker_${gridConfig.columns}x${gridConfig.rows}_${imageName.replace(/\.[^/.]+$/, '')}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      mime,
      exportQuality
    );
  };

  // Download Printable Blank Grid Paper PDF
  const handleDownloadBlankGridPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'in',
      format: [8.5, 11],
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(`TheGridMaker – Printable Grid Paper (${gridConfig.columns} × ${gridConfig.rows})`, 0.75, 0.8);

    const startX = 0.75;
    const startY = 1.2;
    const w = 7.0;
    const h = 9.0;
    const cellW = w / gridConfig.columns;
    const cellH = h / gridConfig.rows;

    doc.setDrawColor(71, 85, 105);
    doc.setLineWidth(0.015);
    doc.rect(startX, startY, w, h);

    for (let c = 1; c < gridConfig.columns; c++) {
      doc.line(startX + c * cellW, startY, startX + c * cellW, startY + h);
    }
    for (let r = 1; r < gridConfig.rows; r++) {
      doc.line(startX, startY + r * cellH, startX + w, startY + r * cellH);
    }

    if (gridConfig.showLabels) {
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      for (let r = 0; r < gridConfig.rows; r++) {
        for (let c = 0; c < gridConfig.columns; c++) {
          doc.text(
            getA1Label(c, r),
            startX + c * cellW + cellW / 2,
            startY + r * cellH + cellH / 2 + 0.03,
            { align: 'center' }
          );
        }
      }
    }

    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Generated with TheGridMaker • 100% Privacy-First In-Browser Processing', 0.75, 10.5);

    doc.save(`TheGridMaker_GridPaper_${gridConfig.columns}x${gridConfig.rows}.pdf`);
  };

  // Save current grid setup to saved presets
  const handleSaveCurrentSetup = () => {
    const name = presetNameInput.trim() || `Grid ${gridConfig.columns}×${gridConfig.rows} (${gridConfig.lineColor})`;
    onSaveGrid(name, gridConfig);
    setPresetNameInput('');
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  return (
    <div className="flex flex-col lg:flex-row flex-1 lg:h-[calc(100vh-4rem)] lg:overflow-hidden bg-slate-100">
      {/* LEFT COLUMN: Canvas Preview Area (65%) */}
      <div className="flex-1 flex flex-col lg:h-full lg:overflow-hidden border-r border-slate-200 bg-slate-900/5 relative">
        {/* Workspace Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 text-xs">
          {/* File input & sample chips */}
          <div className="flex items-center gap-2 overflow-x-auto py-0.5">
            <label className="flex items-center gap-1.5 px-3 py-1.5 font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer transition-colors shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={() => setIsBlankCanvasMode(!isBlankCanvasMode)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-slate-700 hover:bg-slate-50 transition-colors shrink-0 ${
                isBlankCanvasMode ? 'bg-slate-200 border-slate-400 font-semibold' : 'border-slate-300'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{isBlankCanvasMode ? 'Using Blank Grid' : 'Blank Grid Paper'}</span>
            </button>

            <button
              onClick={() => setSpotlightEnabled((s) => !s)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border transition-colors shrink-0 ${
                spotlightEnabled
                  ? 'bg-amber-100 border-amber-400 text-amber-950 font-semibold'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
              aria-pressed={spotlightEnabled}
              title="Isolate one cell at a time with magnified loupe and progress tracking"
            >
              <Crosshair className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {spotlightEnabled
                  ? `Focus: ${getA1Label(activeCell.col, activeCell.row)}`
                  : 'Cell Focus'}
              </span>
            </button>

            {/* Undo / Redo */}
            <div className="flex items-center border border-slate-200 rounded-md divide-x divide-slate-200 bg-white ml-1">
              <button
                onClick={handleUndo}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                title="Undo (Ctrl+Z)"
                aria-label="Undo action"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleRedo}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo action"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center border border-slate-200 rounded-md divide-x divide-slate-200 bg-white">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.4, z - 0.15))}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 py-1 text-slate-600 font-mono text-[11px] select-none">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.15))}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoomLevel(1)}
                className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                title="Reset Zoom to 100%"
                aria-label="Reset Zoom"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Pro Tools Quick Bar */}
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs overflow-x-auto">
          <span className="text-slate-500 font-semibold whitespace-nowrap">Pro Tools:</span>
          <button
            onClick={onOpenPosterModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <Scissors className="w-3 h-3 text-amber-600" />
            <span>Poster Splitter</span>
          </button>
          <button
            onClick={onOpenPaintByNumberModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <Palette className="w-3 h-3 text-amber-600" />
            <span>Paint-by-Number</span>
          </button>
          <button
            onClick={onOpenColoringPageModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <Layers className="w-3 h-3 text-amber-600" />
            <span>Coloring Page</span>
          </button>
          <button
            onClick={onOpenPerspectiveModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <Sliders className="w-3 h-3 text-amber-600" />
            <span>Perspective 3D</span>
          </button>
          <button
            onClick={onOpenMuralModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3 h-3 text-amber-600" />
            <span>Mural Scale Calc</span>
          </button>
          <button
            onClick={onOpenInstagramModal}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md font-medium text-slate-700 whitespace-nowrap transition-colors"
          >
            <CropIcon className="w-3 h-3 text-emerald-600" />
            <span>Instagram Split</span>
          </button>
        </div>

        {/* Sample Reference Selector Strip */}
        <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-100/70 border-b border-slate-200 text-xs overflow-x-auto">
          <span className="text-slate-500 shrink-0">Sample Photos:</span>
          {SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => selectSample(sample)}
              className={`px-2.5 py-0.5 rounded text-xs transition-colors shrink-0 ${
                imageName === sample.title
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sample.title}
            </button>
          ))}
        </div>

        {/* Upload error notice */}
        {uploadError && (
          <div
            role="alert"
            className="flex items-center justify-between px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-red-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{uploadError}</span>
            </div>
            <button
              onClick={() => setUploadError('')}
              className="p-0.5 hover:bg-red-100 rounded"
              aria-label="Dismiss upload error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Canvas Display Viewport + Docked Spotlight Loupe */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          <div
            ref={viewportRef}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={`h-[380px] lg:h-auto lg:flex-1 lg:min-h-0 overflow-auto p-4 flex relative transition-colors ${
              isDraggingOver ? 'bg-slate-300/70 ring-2 ring-inset ring-slate-900' : 'bg-slate-200/50'
            }`}
          >
            <div
              style={{
                width: `${displayWidth}px`,
                height: `${displayHeight}px`,
              }}
              className="m-auto relative shadow-2xl border border-slate-300 rounded bg-white overflow-hidden shrink-0"
            >
              <canvas
                ref={canvasRef}
                data-testid="grid-canvas"
                className="block w-full h-full"
              />
              <canvas
                ref={overlayCanvasRef}
                data-testid="grid-spotlight-overlay"
                onClick={handleOverlayClick}
                title={
                  spotlightEnabled
                    ? 'Click any cell to focus it'
                    : 'Click any cell to enter Cell Focus Mode'
                }
                className="absolute inset-0 block w-full h-full cursor-crosshair"
              />
            </div>
          </div>

          {spotlightEnabled && (
            <div className="lg:w-[300px] border-t lg:border-t-0 lg:border-l border-slate-200 bg-slate-50 p-3 flex items-center justify-center shrink-0">
              <CellSpotlightLoupe
                activeCell={activeCell}
                cols={gridConfig.columns}
                rows={gridConfig.rows}
                completedLabels={completedLabels}
                sourceCanvasRef={canvasRef}
                renderVersion={renderVersion}
                onStepCell={handleStepCell}
                onToggleComplete={handleToggleCellComplete}
                onClearProgress={handleClearProgress}
                onExitSpotlight={() => setSpotlightEnabled(false)}
              />
            </div>
          )}
        </div>

        {/* Canvas Bottom Status Bar */}
        <div className="flex items-center justify-between px-4 py-1.5 bg-white border-t border-slate-200 text-[11px] text-slate-500 font-mono tabular-nums">
          <span>
            {isBlankCanvasMode ? 'Blank Grid Paper' : imageName} · {gridConfig.columns}×
            {gridConfig.rows} ({gridConfig.columns * gridConfig.rows} cells)
            {completedLabels.length > 0 && ` · ${completedLabels.length} drawn`}
          </span>
          <span className="text-emerald-700 font-sans font-medium">
            100% In-Browser • 0 Bytes Sent to Cloud
          </span>
        </div>
      </div>

      {/* RIGHT COLUMN: Control Panel (35%) */}
      <div className="w-full lg:w-[380px] xl:w-[420px] bg-white flex flex-col lg:h-full border-t lg:border-t-0 border-slate-200 lg:overflow-hidden shrink-0">
        {/* Tab Headers */}
        <div className="flex items-center border-b border-slate-200 text-xs font-medium">
          <button
            onClick={() => setActiveTab('grid')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors whitespace-nowrap px-1 ${
              activeTab === 'grid'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => setActiveTab('study')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors whitespace-nowrap px-1 ${
              activeTab === 'study'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Study
          </button>
          <button
            onClick={() => setActiveTab('transform')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors whitespace-nowrap px-1 ${
              activeTab === 'transform'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Crop
          </button>
          <button
            onClick={() => setActiveTab('labels')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors whitespace-nowrap px-1 ${
              activeTab === 'labels'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Labels
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors whitespace-nowrap px-1 ${
              activeTab === 'export'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Export
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: GRID CONTROLS */}
          {activeTab === 'grid' && (
            <div className="space-y-6">
              {/* Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Grid Presets
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    [3, 3],
                    [4, 4],
                    [5, 5],
                    [6, 6],
                    [8, 8],
                    [10, 10],
                    [12, 12],
                    [16, 16],
                  ].map(([c, r]) => (
                    <button
                      key={`${c}x${r}`}
                      onClick={() => {
                        const newConfig = { ...gridConfig, columns: c, rows: r };
                        setGridConfig(newConfig);
                        pushHistory(newConfig, transform);
                      }}
                      className={`py-1.5 px-2 text-xs font-mono rounded border transition-colors ${
                        gridConfig.columns === c && gridConfig.rows === r
                          ? 'bg-slate-900 text-white border-slate-900 font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {c}×{r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rows & Columns Inputs */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Columns ({gridConfig.columns})
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="40"
                    value={gridConfig.columns}
                    onChange={(e) => {
                      const newConfig = { ...gridConfig, columns: parseInt(e.target.value, 10) };
                      setGridConfig(newConfig);
                      pushHistory(newConfig, transform);
                    }}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rows ({gridConfig.rows}){gridConfig.lockSquareCells ? ' · Auto' : ''}
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="40"
                    disabled={Boolean(gridConfig.lockSquareCells)}
                    value={gridConfig.rows}
                    onChange={(e) => {
                      const newConfig = { ...gridConfig, rows: parseInt(e.target.value, 10) };
                      setGridConfig(newConfig);
                      pushHistory(newConfig, transform);
                    }}
                    className={`w-full accent-slate-900 ${
                      gridConfig.lockSquareCells ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  />
                </div>
              </div>

              {/* Line Color */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Line Color
                </label>
                <div className="flex items-center gap-2">
                  {[
                    { label: 'Red', val: '#ef4444' },
                    { label: 'White', val: '#ffffff' },
                    { label: 'Black', val: '#0f172a' },
                    { label: 'Cyan', val: '#06b6d4' },
                    { label: 'Yellow', val: '#eab308' },
                  ].map((c) => (
                    <button
                      key={c.val}
                      onClick={() => setGridConfig({ ...gridConfig, lineColor: c.val })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        gridConfig.lineColor === c.val
                          ? 'scale-110 border-slate-900 ring-2 ring-slate-400'
                          : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: c.val }}
                      title={c.label}
                      aria-label={`Select ${c.label} grid line color`}
                    />
                  ))}
                  <input
                    type="color"
                    value={gridConfig.lineColor}
                    onChange={(e) => setGridConfig({ ...gridConfig, lineColor: e.target.value })}
                    className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer"
                    title="Custom Color"
                  />
                </div>
              </div>

              {/* Line Thickness */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Line Thickness</span>
                  <span className="font-mono text-slate-500">{gridConfig.lineThickness}px</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={gridConfig.lineThickness}
                  onChange={(e) =>
                    setGridConfig({ ...gridConfig, lineThickness: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* Line Opacity */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Opacity</span>
                  <span className="font-mono text-slate-500">
                    {Math.round(gridConfig.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={gridConfig.opacity}
                  onChange={(e) =>
                    setGridConfig({ ...gridConfig, opacity: parseFloat(e.target.value) })
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* Artist Geometric Helpers */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                  <span>Lock Square Cells (1:1 Ratio)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(gridConfig.lockSquareCells)}
                    onChange={(e) =>
                      setGridConfig({ ...gridConfig, lockSquareCells: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>

                <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                  <span>Diagonal Cell Crosses (X)</span>
                  <input
                    type="checkbox"
                    checked={gridConfig.showDiagonals}
                    onChange={(e) =>
                      setGridConfig({ ...gridConfig, showDiagonals: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>

                <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                  <span>Center Crosshair Guideline</span>
                  <input
                    type="checkbox"
                    checked={gridConfig.showCenterCross}
                    onChange={(e) =>
                      setGridConfig({ ...gridConfig, showCenterCross: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: ARTIST REFERENCE STUDY & VALUE FILTERS */}
          {activeTab === 'study' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Quick Value Study Presets
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setReferenceFilters(DEFAULT_FILTERS)}
                    className={`py-2 px-2.5 text-xs font-medium rounded-md border text-left transition-colors ${
                      !referenceFilters.grayscale &&
                      referenceFilters.valueLevels === 0 &&
                      referenceFilters.blur === 0 &&
                      referenceFilters.contrast === 100 &&
                      referenceFilters.brightness === 100 &&
                      !referenceFilters.invert
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Original Photo
                  </button>
                  <button
                    onClick={() =>
                      setReferenceFilters({
                        ...DEFAULT_FILTERS,
                        grayscale: true,
                        contrast: 120,
                      })
                    }
                    className={`py-2 px-2.5 text-xs font-medium rounded-md border text-left transition-colors ${
                      referenceFilters.grayscale &&
                      referenceFilters.valueLevels === 0 &&
                      referenceFilters.blur === 0
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Charcoal Value (B&amp;W)
                  </button>
                  <button
                    onClick={() =>
                      setReferenceFilters({
                        ...DEFAULT_FILTERS,
                        grayscale: true,
                        valueLevels: 4,
                        contrast: 115,
                      })
                    }
                    className={`py-2 px-2.5 text-xs font-medium rounded-md border text-left transition-colors ${
                      referenceFilters.valueLevels === 4 && referenceFilters.grayscale
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    4-Step Notan Study
                  </button>
                  <button
                    onClick={() =>
                      setReferenceFilters({
                        ...DEFAULT_FILTERS,
                        blur: 5,
                        contrast: 115,
                      })
                    }
                    className={`py-2 px-2.5 text-xs font-medium rounded-md border text-left transition-colors ${
                      referenceFilters.blur >= 4 && referenceFilters.valueLevels === 0
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Squint Massing Blur
                  </button>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                  <span>Grayscale (Strip Hue Distraction)</span>
                  <input
                    type="checkbox"
                    checked={referenceFilters.grayscale}
                    onChange={(e) =>
                      setReferenceFilters({ ...referenceFilters, grayscale: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>

                <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                  <span>Invert Values (Negative Space)</span>
                  <input
                    type="checkbox"
                    checked={referenceFilters.invert}
                    onChange={(e) =>
                      setReferenceFilters({ ...referenceFilters, invert: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>
              </div>

              {/* Value Posterizer / Notan Slider */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Value Posterizer (Notan Steps)</span>
                  <span className="font-mono text-slate-500">
                    {referenceFilters.valueLevels < 2
                      ? 'Off'
                      : `${referenceFilters.valueLevels} tones`}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={referenceFilters.valueLevels < 2 ? 1 : referenceFilters.valueLevels}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setReferenceFilters({
                      ...referenceFilters,
                      valueLevels: val < 2 ? 0 : val,
                    });
                  }}
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-1">
                  <span>Off</span>
                  <span>2 (Pure Notan)</span>
                  <span>5 (Mid-tones)</span>
                  <span>8</span>
                </div>
              </div>

              {/* Squint Blur Slider */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Squint Blur (Mass Shadows)</span>
                  <span className="font-mono text-slate-500">{referenceFilters.blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={referenceFilters.blur}
                  onChange={(e) =>
                    setReferenceFilters({
                      ...referenceFilters,
                      blur: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* Contrast & Brightness */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Contrast</span>
                    <span className="font-mono text-slate-500">{referenceFilters.contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    step="5"
                    value={referenceFilters.contrast}
                    onChange={(e) =>
                      setReferenceFilters({
                        ...referenceFilters,
                        contrast: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Brightness</span>
                    <span className="font-mono text-slate-500">{referenceFilters.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    step="5"
                    value={referenceFilters.brightness}
                    onChange={(e) =>
                      setReferenceFilters({
                        ...referenceFilters,
                        brightness: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
              </div>

              {/* Cell Focus Shortcut Card */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Cell Focus &amp; Progress</span>
                  <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                    {completedLabels.length}/{gridConfig.columns * gridConfig.rows} drawn
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Spotlight a single cell with a magnified 2×2 sub-grid loupe and track completed squares.
                </p>
                <button
                  onClick={() => setSpotlightEnabled((s) => !s)}
                  className="w-full py-2 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                >
                  {spotlightEnabled ? 'Exit Cell Focus Mode' : `Focus Cell ${getA1Label(activeCell.col, activeCell.row)}`}
                </button>
              </div>

              <button
                onClick={() => setReferenceFilters(DEFAULT_FILTERS)}
                className="w-full py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Study Filters</span>
              </button>
            </div>
          )}

          {/* TAB 2: CROP & TRANSFORM */}
          {activeTab === 'transform' && (
            <div className="space-y-6">
              {/* Rotation & Flips */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Orientation & Flips
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      const newT = { ...transform, rotation: (transform.rotation + 90) % 360 };
                      setTransform(newT);
                      pushHistory(gridConfig, newT);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Rotate 90°</span>
                  </button>

                  <button
                    onClick={() => {
                      const newT = { ...transform, flipH: !transform.flipH };
                      setTransform(newT);
                      pushHistory(gridConfig, newT);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md border transition-colors ${
                      transform.flipH
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>Flip H</span>
                  </button>

                  <button
                    onClick={() => {
                      const newT = { ...transform, flipV: !transform.flipV };
                      setTransform(newT);
                      pushHistory(gridConfig, newT);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md border transition-colors ${
                      transform.flipV
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <FlipVertical className="w-3.5 h-3.5" />
                    <span>Flip V</span>
                  </button>
                </div>
              </div>

              {/* Straighten Angle */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Horizon Straighten (±15°)</span>
                  <span className="font-mono text-slate-500">
                    {transform.straightenAngle > 0 ? `+${transform.straightenAngle}°` : `${transform.straightenAngle}°`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  value={transform.straightenAngle}
                  onChange={(e) =>
                    setTransform({ ...transform, straightenAngle: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              {/* Aspect Ratio Lock Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Aspect Ratio Crop
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['free', '1:1', '4:5', '3:4', '2:3', '16:9'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      onClick={() => {
                        const imgW = imageElement?.naturalWidth || imageElement?.width || 1200;
                        const imgH = imageElement?.naturalHeight || imageElement?.height || 900;
                        const nextCrop = calculateCenteredCrop(imgW, imgH, ratio);
                        setCrop({ ...nextCrop, aspectRatio: ratio });
                      }}
                      className={`py-1.5 text-xs font-mono rounded border transition-colors ${
                        crop.aspectRatio === ratio
                          ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              {/* Crop Frame Pan Offset Slider when cropped */}
              {(crop.width < 100 || crop.height < 100) && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>
                      Crop Frame Position ({crop.width < 100 ? 'Horizontal' : 'Vertical'})
                    </span>
                    <span className="font-mono text-slate-500">
                      {crop.width < 100
                        ? `${Math.round((crop.x / Math.max(0.01, 100 - crop.width)) * 100)}%`
                        : `${Math.round((crop.y / Math.max(0.01, 100 - crop.height)) * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={
                      crop.width < 100
                        ? Math.round((crop.x / Math.max(0.01, 100 - crop.width)) * 100)
                        : Math.round((crop.y / Math.max(0.01, 100 - crop.height)) * 100)
                    }
                    onChange={(e) => {
                      const pct = parseInt(e.target.value, 10) / 100;
                      if (crop.width < 100) {
                        setCrop({ ...crop, x: Number(((100 - crop.width) * pct).toFixed(2)) });
                      } else {
                        setCrop({ ...crop, y: Number(((100 - crop.height) * pct).toFixed(2)) });
                      }
                    }}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                </div>
              )}

              {/* Reset Transforms */}
              <button
                onClick={() => {
                  setTransform(DEFAULT_TRANSFORM);
                  setCrop(DEFAULT_CROP);
                  pushHistory(gridConfig, DEFAULT_TRANSFORM);
                }}
                className="w-full py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset All Adjustments</span>
              </button>
            </div>
          )}

          {/* TAB 3: LABELS & PRESETS */}
          {activeTab === 'labels' && (
            <div className="space-y-6">
              {/* Toggle Cell Labels */}
              <div>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-3 cursor-pointer">
                  <span>Show Cell Labels (A1, B2...)</span>
                  <input
                    type="checkbox"
                    checked={gridConfig.showLabels}
                    onChange={(e) =>
                      setGridConfig({ ...gridConfig, showLabels: e.target.checked })
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                  />
                </label>

                {gridConfig.showLabels && (
                  <div className="space-y-4 pl-1">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Label Color
                      </label>
                      <div className="flex items-center gap-2">
                        {[
                          { label: 'White', val: '#ffffff' },
                          { label: 'Black', val: '#0f172a' },
                          { label: 'Gold', val: '#f59e0b' },
                          { label: 'Red', val: '#ef4444' },
                        ].map((c) => (
                          <button
                            key={c.val}
                            onClick={() => setGridConfig({ ...gridConfig, labelColor: c.val })}
                            className={`w-6 h-6 rounded-full border-2 ${
                              gridConfig.labelColor === c.val
                                ? 'scale-110 border-slate-900 ring-2 ring-slate-400'
                                : 'border-slate-300'
                            }`}
                            style={{ backgroundColor: c.val }}
                            title={c.label}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                        <span>Label Font Size</span>
                        <span className="font-mono">{gridConfig.labelSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="24"
                        value={gridConfig.labelSize}
                        onChange={(e) =>
                          setGridConfig({ ...gridConfig, labelSize: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-slate-900 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Save & Load Grid Setups */}
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  Saved Configurations
                </label>

                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Name this grid (e.g. 8x8 Red Fine)"
                    value={presetNameInput}
                    onChange={(e) => setPresetNameInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  <button
                    onClick={handleSaveCurrentSetup}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shrink-0 flex items-center gap-1"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>

                {saveSuccessMsg && (
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mb-2">
                    <Check className="w-3.5 h-3.5" /> Saved to your setups!
                  </p>
                )}

                {savedGrids.length > 0 ? (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {savedGrids.map((setup) => (
                      <div
                        key={setup.id}
                        className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div>
                          <p className="font-medium text-slate-800">{setup.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {setup.config.columns}×{setup.config.rows} • {setup.config.lineThickness}px line
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setGridConfig(setup.config);
                            onLoadGrid(setup.config);
                          }}
                          className="px-2 py-1 text-xs text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded hover:bg-slate-100 font-medium"
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No custom presets saved yet. Configure your grid and click Save above.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              {/* Image Format */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                  File Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setExportFormat('png')}
                    className={`py-2 text-xs font-medium rounded-md border transition-colors ${
                      exportFormat === 'png'
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    PNG (Crisp & Lossless)
                  </button>
                  <button
                    onClick={() => setExportFormat('jpeg')}
                    className={`py-2 text-xs font-medium rounded-md border transition-colors ${
                      exportFormat === 'jpeg'
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    JPG (Smaller Size)
                  </button>
                </div>
              </div>

              {/* Resolution Gating */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                    Resolution Output
                  </label>
                  {!isPro && (
                    <button
                      onClick={onOpenPricing}
                      className="text-[11px] font-semibold text-amber-600 hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Unlock 4K Ultra
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer ${
                      exportResolution === '1600'
                        ? 'border-slate-900 bg-slate-50 font-medium'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="resolution"
                        checked={exportResolution === '1600'}
                        onChange={() => setExportResolution('1600')}
                        className="text-slate-900"
                      />
                      <span>Standard Resolution (up to 1600px)</span>
                    </div>
                    <span className="text-emerald-700 font-semibold">Free</span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer ${
                      exportResolution === '4000'
                        ? 'border-slate-900 bg-slate-50 font-medium'
                        : 'border-slate-200 hover:bg-slate-50'
                    } ${!isPro ? 'opacity-80' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="resolution"
                        checked={exportResolution === '4000'}
                        onChange={() => {
                          if (!isPro) onOpenPricing();
                          else setExportResolution('4000');
                        }}
                        className="text-slate-900"
                      />
                      <span>Ultra High Resolution (4000px Preview)</span>
                    </div>
                    <span className="text-amber-700 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Pro
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer ${
                      exportResolution === 'original'
                        ? 'border-slate-900 bg-slate-50 font-medium'
                        : 'border-slate-200 hover:bg-slate-50'
                    } ${!isPro ? 'opacity-80' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="resolution"
                        checked={exportResolution === 'original'}
                        onChange={() => {
                          if (!isPro) onOpenPricing();
                          else setExportResolution('original');
                        }}
                        className="text-slate-900"
                      />
                      <span>Original Native Camera Resolution</span>
                    </div>
                    <span className="text-amber-700 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Pro
                    </span>
                  </label>
                </div>
              </div>

              {/* Primary Download Button */}
              <button
                onClick={handleDownload}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Gridded Image ({exportFormat.toUpperCase()})</span>
              </button>

              {/* Printable Blank Grid PDF */}
              <button
                onClick={handleDownloadBlankGridPDF}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <FileDown className="w-4 h-4 text-slate-500" />
                <span>Download Printable Grid Paper (Letter PDF)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
