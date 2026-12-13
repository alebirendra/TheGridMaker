/**
 * Pure calculation utilities for TheGridMaker
 */

export interface GridDimensions {
  cols: number;
  rows: number;
  imageWidth: number;
  imageHeight: number;
}

export interface CellRect {
  col: number;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

/**
 * Converts zero-indexed column to spreadsheet style column letters (A, B, ... Z, AA, AB, ...)
 */
export function getColumnLetter(colIndex: number): string {
  let letter = '';
  let temp = colIndex;
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

/**
 * Returns A1-style coordinate string (e.g., A1, B2, AA10)
 * Note: row numbers are 1-indexed for display (1, 2, 3...)
 */
export function getA1Label(colIndex: number, rowIndex: number): string {
  return `${getColumnLetter(colIndex)}${rowIndex + 1}`;
}

/**
 * Computes cell positions and sizes given total dimensions and row/col counts
 */
export function calculateGridCells(
  width: number,
  height: number,
  cols: number,
  rows: number
): CellRect[] {
  const safeCols = Math.max(1, Math.round(cols));
  const safeRows = Math.max(1, Math.round(rows));
  const cellWidth = width / safeCols;
  const cellHeight = height / safeRows;

  const cells: CellRect[] = [];
  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      cells.push({
        col: c,
        row: r,
        x: c * cellWidth,
        y: r * cellHeight,
        width: cellWidth,
        height: cellHeight,
        label: getA1Label(c, r),
      });
    }
  }
  return cells;
}

/**
 * Paper sizes in inches [width, height] (portrait)
 */
export const PAPER_SIZES: Record<string, [number, number]> = {
  letter: [8.5, 11],
  a4: [8.27, 11.69],
  legal: [8.5, 14],
  tabloid: [11, 17],
  a3: [11.69, 16.54],
};

export interface PosterSheetLayout {
  totalSheetsX: number;
  totalSheetsY: number;
  totalSheets: number;
  sheetWidthPx: number;
  sheetHeightPx: number;
  scaleFactor: number;
  targetWidthInches: number;
  targetHeightInches: number;
}

/**
 * Calculates poster splitting sheets across standard paper sizes with margin overlap
 */
export function calculatePosterSheets(
  imageWidth: number,
  imageHeight: number,
  targetWidthInches: number,
  paperType: keyof typeof PAPER_SIZES = 'letter',
  overlapInches = 0.5,
  dpi = 150
): PosterSheetLayout {
  const [paperW, paperH] = PAPER_SIZES[paperType] || PAPER_SIZES.letter;
  const printableW = Math.max(1, paperW - overlapInches * 2);
  const printableH = Math.max(1, paperH - overlapInches * 2);

  const aspectRatio = imageHeight / Math.max(1, imageWidth);
  const targetHeightInches = targetWidthInches * aspectRatio;

  const totalSheetsX = Math.ceil(targetWidthInches / printableW);
  const totalSheetsY = Math.ceil(targetHeightInches / printableH);

  const scaleFactor = (targetWidthInches * dpi) / Math.max(1, imageWidth);

  return {
    totalSheetsX,
    totalSheetsY,
    totalSheets: totalSheetsX * totalSheetsY,
    sheetWidthPx: Math.round(paperW * dpi),
    sheetHeightPx: Math.round(paperH * dpi),
    scaleFactor,
    targetWidthInches,
    targetHeightInches,
  };
}

/**
 * Mural scaling calculator: given reference dimensions and real-world canvas/wall dimensions
 */
export interface MuralScaleResult {
  scaleFactor: number;
  wallAspectRatio: number;
  referenceAspectRatio: number;
  aspectRatioMismatch: boolean;
  gridCellReferenceSize: { width: number; height: number };
  gridCellWallSize: { width: number; height: number };
  recommendedCols: number;
  recommendedRows: number;
}

export function calculateMuralScale(
  refWidth: number,
  refHeight: number,
  wallWidth: number,
  wallHeight: number,
  gridCols = 10,
  gridRows = 10
): MuralScaleResult {
  const safeRefW = Math.max(1, refWidth);
  const safeRefH = Math.max(1, refHeight);
  const safeWallW = Math.max(1, wallWidth);
  const safeWallH = Math.max(1, wallHeight);

  const refAspect = safeRefW / safeRefH;
  const wallAspect = safeWallW / safeWallH;
  const scaleFactor = safeWallW / safeRefW;
  const aspectRatioMismatch = Math.abs(refAspect - wallAspect) > 0.05;

  return {
    scaleFactor,
    referenceAspectRatio: refAspect,
    wallAspectRatio: wallAspect,
    aspectRatioMismatch,
    gridCellReferenceSize: {
      width: safeRefW / gridCols,
      height: safeRefH / gridRows,
    },
    gridCellWallSize: {
      width: safeWallW / gridCols,
      height: safeWallH / gridRows,
    },
    recommendedCols: gridCols,
    recommendedRows: Math.round(gridCols / wallAspect) || 1,
  };
}

/**
 * Computes the row count that yields cells closest to a 1:1 square
 * given canvas pixel dimensions and column count.
 */
export function calculateSquareGridRows(
  canvasWidth: number,
  canvasHeight: number,
  cols: number
): number {
  const safeW = Math.max(1, canvasWidth);
  const safeH = Math.max(1, canvasHeight);
  const safeCols = Math.max(1, Math.round(cols));
  const cellWidth = safeW / safeCols;
  return Math.max(1, Math.min(60, Math.round(safeH / cellWidth)));
}

/**
 * Calculates a centered percentage crop box [0..100] matching the requested aspect ratio.
 */
export function calculateCenteredCrop(
  imageWidth: number,
  imageHeight: number,
  aspectRatio: 'free' | '1:1' | '4:5' | '3:4' | '2:3' | '16:9'
): { x: number; y: number; width: number; height: number } {
  if (aspectRatio === 'free' || imageWidth <= 0 || imageHeight <= 0) {
    return { x: 0, y: 0, width: 100, height: 100 };
  }

  const ratioMap: Record<Exclude<typeof aspectRatio, 'free'>, number> = {
    '1:1': 1,
    '4:5': 4 / 5,
    '3:4': 3 / 4,
    '2:3': 2 / 3,
    '16:9': 16 / 9,
  };

  const targetAspect = ratioMap[aspectRatio];
  const imgAspect = imageWidth / imageHeight;

  if (Math.abs(imgAspect - targetAspect) < 0.001) {
    return { x: 0, y: 0, width: 100, height: 100 };
  }

  if (imgAspect > targetAspect) {
    // Image is wider than target aspect: full height, reduced width
    const widthPct = (targetAspect / imgAspect) * 100;
    return {
      x: Number(((100 - widthPct) / 2).toFixed(2)),
      y: 0,
      width: Number(widthPct.toFixed(2)),
      height: 100,
    };
  } else {
    // Image is taller than target aspect: full width, reduced height
    const heightPct = (imgAspect / targetAspect) * 100;
    return {
      x: 0,
      y: Number(((100 - heightPct) / 2).toFixed(2)),
      width: 100,
      height: Number(heightPct.toFixed(2)),
    };
  }
}

/**
 * Maps pixel coordinates on a gridded canvas to a cell coordinate and A1 label.
 */
export function findCellAtPoint(
  px: number,
  py: number,
  width: number,
  height: number,
  cols: number,
  rows: number
): { col: number; row: number; label: string } | null {
  if (width <= 0 || height <= 0 || cols <= 0 || rows <= 0) return null;
  if (px < 0 || py < 0 || px > width || py > height) return null;

  const col = Math.min(cols - 1, Math.max(0, Math.floor((px / width) * cols)));
  const row = Math.min(rows - 1, Math.max(0, Math.floor((py / height) * rows)));

  return {
    col,
    row,
    label: getA1Label(col, row),
  };
}

/**
 * Advances active cell coordinate by reading order or directional keys.
 */
export function getNextCellCoord(
  col: number,
  row: number,
  cols: number,
  rows: number,
  direction: 'next' | 'prev' | 'up' | 'down' | 'left' | 'right'
): { col: number; row: number } {
  const safeCols = Math.max(1, cols);
  const safeRows = Math.max(1, rows);
  const c = Math.min(safeCols - 1, Math.max(0, col));
  const r = Math.min(safeRows - 1, Math.max(0, row));

  switch (direction) {
    case 'next': {
      if (c + 1 < safeCols) return { col: c + 1, row: r };
      if (r + 1 < safeRows) return { col: 0, row: r + 1 };
      return { col: 0, row: 0 };
    }
    case 'prev': {
      if (c - 1 >= 0) return { col: c - 1, row: r };
      if (r - 1 >= 0) return { col: safeCols - 1, row: r - 1 };
      return { col: safeCols - 1, row: safeRows - 1 };
    }
    case 'right':
      return { col: Math.min(safeCols - 1, c + 1), row: r };
    case 'left':
      return { col: Math.max(0, c - 1), row: r };
    case 'down':
      return { col: c, row: Math.min(safeRows - 1, r + 1) };
    case 'up':
      return { col: c, row: Math.max(0, r - 1) };
  }
}

/**
 * Quantizes an 8-bit luminance value [0..255] into N discrete value levels [2..8].
 */
export function posterizeValue(luminance: number, levels: number): number {
  const clampedLum = Math.min(255, Math.max(0, luminance));
  const safeLevels = Math.min(8, Math.max(2, Math.round(levels)));
  const bucket = Math.min(
    safeLevels - 1,
    Math.floor((clampedLum / 256) * safeLevels)
  );
  return Math.round((bucket / (safeLevels - 1)) * 255);
}

