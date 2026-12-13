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
