import jsPDF from 'jspdf';
import JSZip from 'jszip';
import {
  GridConfig,
  CropState,
  TransformState,
  PosterConfig,
  PaintByNumberConfig,
  ColoringPageConfig,
  PerspectiveConfig,
  ReferenceFilterState,
} from '../types';
import { getA1Label, calculateGridCells, PAPER_SIZES, posterizeValue } from './gridCalculations';

/**
 * Draws the grid and labels onto a 2D canvas context
 */
export function drawGridOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: GridConfig
) {
  const {
    rows,
    columns,
    lineColor,
    lineThickness,
    opacity,
    showLabels,
    labelColor,
    labelSize,
    showDiagonals,
    showCenterCross,
  } = config;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = lineThickness;
  ctx.lineCap = 'square';

  const cellWidth = width / columns;
  const cellHeight = height / rows;

  // 1. Draw vertical grid lines
  for (let c = 0; c <= columns; c++) {
    const x = Math.round(c * cellWidth);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // 2. Draw horizontal grid lines
  for (let r = 0; r <= rows; r++) {
    const y = Math.round(r * cellHeight);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 3. Draw diagonal lines per cell if requested
  if (showDiagonals) {
    ctx.lineWidth = Math.max(1, lineThickness * 0.6);
    ctx.setLineDash([4, 4]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const x1 = c * cellWidth;
        const y1 = r * cellHeight;
        const x2 = x1 + cellWidth;
        const y2 = y1 + cellHeight;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.moveTo(x2, y1);
        ctx.lineTo(x1, y2);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
  }

  // 4. Center crosshair
  if (showCenterCross) {
    ctx.lineWidth = Math.max(2, lineThickness * 1.5);
    ctx.strokeStyle = lineColor;
    ctx.setLineDash([8, 6]);

    const midX = width / 2;
    const midY = height / 2;

    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, height);
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    ctx.setLineDash([]);
  }

  ctx.restore();

  // 5. Draw cell labels (A1, B2...)
  if (showLabels) {
    ctx.save();
    // Font scale proportional to cell size
    const fontSize = Math.max(10, Math.min(cellWidth * 0.28, cellHeight * 0.28, labelSize * 2.2));
    ctx.font = `600 ${Math.round(fontSize)}px "Plus Jakarta Sans", "JetBrains Mono", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const label = getA1Label(c, r);
        const cx = c * cellWidth + cellWidth / 2;
        const cy = r * cellHeight + cellHeight / 2;

        // Dark text outline or pill backing for 100% legibility on any image
        ctx.strokeStyle = labelColor === '#ffffff' ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3.5;
        ctx.strokeText(label, cx, cy);

        ctx.fillStyle = labelColor;
        ctx.fillText(label, cx, cy);
      }
    }
    ctx.restore();
  }
}

/**
 * Draws image with transformation (rotation, straighten, flip, crop)
 */
export function drawTransformedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  targetWidth: number,
  targetHeight: number,
  transform: TransformState,
  crop?: CropState
) {
  ctx.save();
  ctx.translate(targetWidth / 2, targetHeight / 2);

  // Straighten rotation
  const totalAngle = (transform.rotation + transform.straightenAngle) * (Math.PI / 180);
  ctx.rotate(totalAngle);

  // Flip
  const scaleX = transform.flipH ? -1 : 1;
  const scaleY = transform.flipV ? -1 : 1;
  ctx.scale(scaleX, scaleY);

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (crop && (crop.width < 100 || crop.height < 100)) {
    sx = (crop.x / 100) * img.width;
    sy = (crop.y / 100) * img.height;
    sw = (crop.width / 100) * img.width;
    sh = (crop.height / 100) * img.height;
  }

  // Swap destination draw box when rotated 90 or 270 degrees so aspect ratio stays true
  const normRot = ((transform.rotation % 360) + 360) % 360;
  const isQuarterRotated = normRot === 90 || normRot === 270;
  const drawW = isQuarterRotated ? targetHeight : targetWidth;
  const drawH = isQuarterRotated ? targetWidth : targetHeight;

  ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

/**
 * Splits an image into Instagram tile canvases with smart reading-order numbers
 */
export async function createInstagramTiles(
  sourceCanvas: HTMLCanvasElement,
  cols = 3,
  rows = 3
): Promise<{ index: number; dataUrl: string; blob: Blob }[]> {
  const tileWidth = Math.floor(sourceCanvas.width / cols);
  const tileHeight = Math.floor(sourceCanvas.height / rows);
  const tiles: { index: number; dataUrl: string; blob: Blob }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tileCanvas = document.createElement('canvas');
      tileCanvas.width = tileWidth;
      tileCanvas.height = tileHeight;
      const ctx = tileCanvas.getContext('2d');
      if (!ctx) continue;

      ctx.drawImage(
        sourceCanvas,
        c * tileWidth,
        r * tileHeight,
        tileWidth,
        tileHeight,
        0,
        0,
        tileWidth,
        tileHeight
      );

      const index = r * cols + c + 1;
      const blob = await new Promise<Blob>((res) =>
        tileCanvas.toBlob((b) => res(b || new Blob()), 'image/png')
      );
      const dataUrl = tileCanvas.toDataURL('image/png');

      tiles.push({ index, dataUrl, blob });
    }
  }

  return tiles;
}

/**
 * Creates a ZIP archive of all Instagram tiles
 */
export async function downloadInstagramZip(
  tiles: { index: number; blob: Blob }[],
  filename = 'TheGridMaker_Instagram_Tiles.zip'
): Promise<void> {
  const zip = new JSZip();
  tiles.forEach((tile) => {
    const pad = tile.index.toString().padStart(2, '0');
    zip.file(`tile_${pad}.png`, tile.blob);
  });

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates a Multi-page Poster PDF with alignment cut marks, overlap margins, and assembly guide
 */
export async function generatePosterPDF(
  sourceCanvas: HTMLCanvasElement,
  config: PosterConfig,
  gridConfig: GridConfig
): Promise<void> {
  const { targetWidthInches, paperSize, overlapMarginInches, includeCutTicks } = config;
  const [paperW, paperH] = PAPER_SIZES[paperSize] || PAPER_SIZES.letter;

  const printableW = Math.max(1, paperW - overlapMarginInches * 2);
  const printableH = Math.max(1, paperH - overlapMarginInches * 2);

  const aspectRatio = sourceCanvas.height / Math.max(1, sourceCanvas.width);
  const targetHeightInches = targetWidthInches * aspectRatio;

  const sheetsX = Math.ceil(targetWidthInches / printableW);
  const sheetsY = Math.ceil(targetHeightInches / printableH);

  // Initialize jsPDF document (inches unit)
  const doc = new jsPDF({
    orientation: paperW > paperH ? 'landscape' : 'portrait',
    unit: 'in',
    format: [paperW, paperH],
  });

  // 1. Cover / Assembly Guide Page
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('TheGridMaker – Poster Assembly Guide', 0.8, 1.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Total Physical Dimensions: ${targetWidthInches.toFixed(1)}" × ${targetHeightInches.toFixed(1)}"`, 0.8, 1.7);
  doc.text(`Paper Format: ${paperSize.toUpperCase()} (${paperW}" × ${paperH}")`, 0.8, 2.0);
  doc.text(`Sheet Matrix: ${sheetsX} columns × ${sheetsY} rows (Total: ${sheetsX * sheetsY} sheets)`, 0.8, 2.3);
  doc.text(`Overlap Glue Margins: ${overlapMarginInches}" on all edges | 100% Client-Side Render`, 0.8, 2.6);

  // Assembly diagram
  const diagStartX = 0.8;
  const diagStartY = 3.2;
  const diagCellW = Math.min(1.2, 5.5 / sheetsX);
  const diagCellH = diagCellW * (paperH / paperW);

  doc.setFontSize(9);
  for (let r = 0; r < sheetsY; r++) {
    for (let c = 0; c < sheetsX; c++) {
      const sheetNum = r * sheetsX + c + 1;
      const x = diagStartX + c * diagCellW;
      const y = diagStartY + r * diagCellH;
      doc.setDrawColor(100, 116, 139);
      doc.rect(x, y, diagCellW, diagCellH);
      doc.text(`Sheet ${sheetNum}`, x + diagCellW / 2, y + diagCellH / 2 + 0.05, { align: 'center' });
    }
  }

  // 2. Individual Printable Sheets
  const sheetPixelW = Math.floor(sourceCanvas.width / sheetsX);
  const sheetPixelH = Math.floor(sourceCanvas.height / sheetsY);

  for (let r = 0; r < sheetsY; r++) {
    for (let c = 0; c < sheetsX; c++) {
      doc.addPage([paperW, paperH]);
      const sheetNum = r * sheetsX + c + 1;

      // Extract sheet slice from sourceCanvas
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = sheetPixelW;
      tempCanvas.height = sheetPixelH;
      const tCtx = tempCanvas.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(
          sourceCanvas,
          c * sheetPixelW,
          r * sheetPixelH,
          sheetPixelW,
          sheetPixelH,
          0,
          0,
          sheetPixelW,
          sheetPixelH
        );

        const imgData = tempCanvas.toDataURL('image/jpeg', 0.95);
        doc.addImage(
          imgData,
          'JPEG',
          overlapMarginInches,
          overlapMarginInches,
          printableW,
          printableH
        );
      }

      // Overlap dashed guides and corner cut ticks
      if (includeCutTicks) {
        doc.setDrawColor(148, 163, 184);
        doc.setLineDashPattern([0.05, 0.05], 0);
        // Overlap margin border
        doc.rect(
          overlapMarginInches,
          overlapMarginInches,
          printableW,
          printableH
        );
        doc.setLineDashPattern([], 0);

        // Sheet Header stamp
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `TheGridMaker Poster • Sheet ${sheetNum} of ${sheetsX * sheetsY} (Col ${c + 1}, Row ${r + 1}) • Cut on dashed line`,
          overlapMarginInches,
          overlapMarginInches - 0.15
        );
      }
    }
  }

  doc.save(`TheGridMaker_Poster_${targetWidthInches}in_${paperSize}.pdf`);
}

/**
 * Generates Paint-by-Number quantization and outlines
 */
export function processPaintByNumber(
  sourceCanvas: HTMLCanvasElement,
  config: PaintByNumberConfig
): {
  templateCanvas: HTMLCanvasElement;
  palette: { index: number; r: number; g: number; b: number; hex: string; count: number }[];
} {
  const width = Math.min(1000, sourceCanvas.width);
  const height = Math.round(width * (sourceCanvas.height / sourceCanvas.width));

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d')!;
  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Simple and fast K-means color clustering simulation
  const k = Math.min(24, Math.max(8, config.colorCount));
  const step = 6; // subsample for initial centroid calculation
  const samplePixels: [number, number, number][] = [];

  for (let i = 0; i < data.length; i += 4 * step) {
    samplePixels.push([data[i], data[i + 1], data[i + 2]]);
  }

  // Pick initial centroids evenly spaced
  const centroids: [number, number, number][] = [];
  for (let i = 0; i < k; i++) {
    const idx = Math.floor((i / k) * samplePixels.length);
    centroids.push([...samplePixels[idx]]);
  }

  // Run 3 iterations of K-Means
  for (let iter = 0; iter < 3; iter++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]); // r, g, b, count
    for (const [r, g, b] of samplePixels) {
      let minDist = Infinity;
      let bestCluster = 0;
      for (let c = 0; c < k; c++) {
        const dr = r - centroids[c][0];
        const dg = g - centroids[c][1];
        const db = b - centroids[c][2];
        const dist = dr * dr + dg * dg + db * db;
        if (dist < minDist) {
          minDist = dist;
          bestCluster = c;
        }
      }
      sums[bestCluster][0] += r;
      sums[bestCluster][1] += g;
      sums[bestCluster][2] += b;
      sums[bestCluster][3]++;
    }

    for (let c = 0; c < k; c++) {
      if (sums[c][3] > 0) {
        centroids[c][0] = Math.round(sums[c][0] / sums[c][3]);
        centroids[c][1] = Math.round(sums[c][1] / sums[c][3]);
        centroids[c][2] = Math.round(sums[c][2] / sums[c][3]);
      }
    }
  }

  // Map every pixel to best centroid
  const labels = new Uint8Array(width * height);
  const colorCounts = new Array(k).fill(0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      let minDist = Infinity;
      let bestCluster = 0;
      for (let c = 0; c < k; c++) {
        const dr = r - centroids[c][0];
        const dg = g - centroids[c][1];
        const db = b - centroids[c][2];
        const dist = dr * dr + dg * dg + db * db;
        if (dist < minDist) {
          minDist = dist;
          bestCluster = c;
        }
      }

      labels[y * width + x] = bestCluster;
      colorCounts[bestCluster]++;
    }
  }

  // Create clean outline template canvas
  const templateCanvas = document.createElement('canvas');
  templateCanvas.width = width;
  templateCanvas.height = height;
  const tCtx = templateCanvas.getContext('2d')!;
  tCtx.fillStyle = '#ffffff';
  tCtx.fillRect(0, 0, width, height);

  const templateImgData = tCtx.getImageData(0, 0, width, height);
  const tData = templateImgData.data;

  // Boundary edge detection between clusters
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const current = labels[y * width + x];
      const right = labels[y * width + (x + 1)];
      const down = labels[(y + 1) * width + x];

      if (current !== right || current !== down) {
        const tIdx = (y * width + x) * 4;
        tData[tIdx] = 70; // dark gray outline
        tData[tIdx + 1] = 80;
        tData[tIdx + 2] = 95;
      }
    }
  }
  tCtx.putImageData(templateImgData, 0, 0);

  // Draw numbers at cell checkpoints
  if (config.showNumbers) {
    tCtx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillStyle = '#334155';

    const sampleStep = 32;
    for (let y = sampleStep / 2; y < height; y += sampleStep) {
      for (let x = sampleStep / 2; x < width; x += sampleStep) {
        const cluster = labels[Math.floor(y) * width + Math.floor(x)];
        const num = cluster + 1;
        // White backing halo
        tCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        tCtx.lineWidth = 3;
        tCtx.strokeText(num.toString(), x, y);
        tCtx.fillText(num.toString(), x, y);
      }
    }
  }

  const palette = centroids.map(([r, g, b], i) => ({
    index: i + 1,
    r,
    g,
    b,
    hex: `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`,
    count: colorCounts[i],
  }));

  return { templateCanvas, palette };
}

/**
 * Generates printable coloring page line art
 */
export function processColoringPage(
  sourceCanvas: HTMLCanvasElement,
  config: ColoringPageConfig
): HTMLCanvasElement {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(sourceCanvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // 1. Grayscale
  const gray = new Float32Array(width * height);
  for (let i = 0; i < data.length; i += 4) {
    gray[i / 4] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  // 2. Sobel edge detection
  const edges = new Uint8ClampedArray(width * height);
  const thresh = config.threshold * 2.5;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      // Sobel horizontal
      const gx =
        -1 * gray[idx - width - 1] +
        1 * gray[idx - width + 1] +
        -2 * gray[idx - 1] +
        2 * gray[idx + 1] +
        -1 * gray[idx + width - 1] +
        1 * gray[idx + width + 1];

      // Sobel vertical
      const gy =
        -1 * gray[idx - width - 1] +
        -2 * gray[idx - width] +
        -1 * gray[idx - width + 1] +
        1 * gray[idx + width - 1] +
        2 * gray[idx + width] +
        1 * gray[idx + width + 1];

      const mag = Math.sqrt(gx * gx + gy * gy);
      edges[idx] = mag > thresh ? 0 : 255; // 0 = black line, 255 = white background
    }
  }

  // 3. Render back
  for (let i = 0; i < edges.length; i++) {
    const val = config.invertColors ? 255 - edges[i] : edges[i];
    const p = i * 4;
    data[p] = val;
    data[p + 1] = val;
    data[p + 2] = val;
    data[p + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Renders 1-Point, 2-Point, or 3-Point perspective grid overlay
 */
export function drawPerspectiveGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: PerspectiveConfig
) {
  ctx.save();
  ctx.strokeStyle = config.lineColor;
  ctx.globalAlpha = config.opacity;
  ctx.lineWidth = 1.5;

  const horizonY = (config.horizonY / 100) * height;

  // Horizon Line
  ctx.beginPath();
  ctx.setLineDash([6, 4]);
  ctx.moveTo(0, horizonY);
  ctx.lineTo(width, horizonY);
  ctx.stroke();
  ctx.setLineDash([]);

  const lines = config.density;

  if (config.type === '1-point') {
    // Single central vanishing point
    const vpX = (config.vp1X / 100) * width;

    // Draw rays radiating from VP to canvas borders
    for (let i = 0; i <= lines; i++) {
      const targetX = (i / lines) * width;
      ctx.beginPath();
      ctx.moveTo(vpX, horizonY);
      ctx.lineTo(targetX, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vpX, horizonY);
      ctx.lineTo(targetX, 0);
      ctx.stroke();
    }
  } else if (config.type === '2-point') {
    // Two vanishing points on the horizon
    const vp1X = (config.vp1X / 100) * width;
    const vp2X = (config.vp2X / 100) * width;

    for (let i = 0; i <= lines; i++) {
      const targetY = (i / lines) * height;
      ctx.beginPath();
      ctx.moveTo(vp1X, horizonY);
      ctx.lineTo(width, targetY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vp2X, horizonY);
      ctx.lineTo(0, targetY);
      ctx.stroke();
    }
  } else {
    // 3-point: Two on horizon, one vertical zenith/nadir
    const vp1X = (config.vp1X / 100) * width;
    const vp2X = (config.vp2X / 100) * width;
    const vp3Y = (config.vp3Y / 100) * height;
    const vp3X = width / 2;

    for (let i = 0; i <= lines; i++) {
      const targetX = (i / lines) * width;
      ctx.beginPath();
      ctx.moveTo(vp1X, horizonY);
      ctx.lineTo(targetX, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vp2X, horizonY);
      ctx.lineTo(targetX, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vp3X, vp3Y);
      ctx.lineTo(targetX, horizonY);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Applies non-destructive artist reference filters (Grayscale, Value Posterizer / Notan,
 * Squint Blur, Contrast, Brightness, Invert) to a 2D canvas.
 */
export function applyReferenceFilters(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  filters: ReferenceFilterState
) {
  const hasCssFilters =
    filters.grayscale ||
    filters.blur > 0 ||
    filters.contrast !== 100 ||
    filters.brightness !== 100 ||
    filters.invert;

  if (hasCssFilters) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');
    if (tCtx) {
      tCtx.drawImage(ctx.canvas, 0, 0);
      const parts: string[] = [];
      if (filters.grayscale) parts.push('grayscale(100%)');
      if (filters.brightness !== 100) parts.push(`brightness(${filters.brightness}%)`);
      if (filters.contrast !== 100) parts.push(`contrast(${filters.contrast}%)`);
      if (filters.blur > 0) parts.push(`blur(${filters.blur}px)`);
      if (filters.invert) parts.push('invert(100%)');

      ctx.save();
      ctx.clearRect(0, 0, width, height);
      ctx.filter = parts.join(' ');
      ctx.drawImage(temp, 0, 0);
      ctx.restore();
    }
  }

  // Value Posterizer / Notan Study (2..8 discrete tonal steps)
  if (filters.valueLevels >= 2) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const levels = filters.valueLevels;

    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const quantized = posterizeValue(lum, levels);
      if (filters.grayscale) {
        data[i] = quantized;
        data[i + 1] = quantized;
        data[i + 2] = quantized;
      } else {
        // Preserve hue ratio while snapping luminance to value steps
        const ratio = lum > 1 ? quantized / lum : 0;
        data[i] = Math.min(255, Math.round(data[i] * ratio));
        data[i + 1] = Math.min(255, Math.round(data[i + 1] * ratio));
        data[i + 2] = Math.min(255, Math.round(data[i + 2] * ratio));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
}

/**
 * Draws the interactive Cell Spotlight dimming mask and completed-cell check badges
 * onto the dedicated overlay canvas so base exports stay clean.
 */
export function drawCellSpotlightOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cols: number,
  rows: number,
  activeCell: { col: number; row: number } | null,
  completedLabels: string[],
  spotlightEnabled: boolean
) {
  ctx.clearRect(0, 0, width, height);

  const cellW = width / Math.max(1, cols);
  const cellH = height / Math.max(1, rows);
  const completedSet = new Set(completedLabels);

  // 1. Subtle completed-cell tint & corner check badge
  if (completedSet.size > 0) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const label = getA1Label(c, r);
        if (!completedSet.has(label)) continue;

        const x = c * cellW;
        const y = r * cellH;

        ctx.save();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
        ctx.fillRect(x, y, cellW, cellH);

        // Compact corner badge
        const badgeSize = Math.max(14, Math.min(24, Math.min(cellW, cellH) * 0.25));
        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.arc(x + cellW - badgeSize * 0.65, y + badgeSize * 0.65, badgeSize * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, badgeSize * 0.11);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cx = x + cellW - badgeSize * 0.65;
        const cy = y + badgeSize * 0.65;
        const s = badgeSize * 0.18;
        ctx.beginPath();
        ctx.moveTo(cx - s, cy);
        ctx.lineTo(cx - s * 0.2, cy + s * 0.85);
        ctx.lineTo(cx + s * 1.1, cy - s * 0.7);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 2. Spotlight dimming mask around active cell
  if (spotlightEnabled && activeCell) {
    const ax = activeCell.col * cellW;
    const ay = activeCell.row * cellH;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.rect(ax, ay, cellW, cellH);
    ctx.fill('evenodd');

    // Crisp amber spotlight border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(3, Math.min(6, Math.min(cellW, cellH) * 0.035));
    ctx.strokeRect(ax + 1.5, ay + 1.5, Math.max(1, cellW - 3), Math.max(1, cellH - 3));
    ctx.restore();
  }
}

/**
 * Renders a magnified view of a single grid cell into the Cell Inspector Loupe canvas.
 */
export function drawMagnifiedCellLoupe(
  loupeCanvas: HTMLCanvasElement,
  sourceCanvas: HTMLCanvasElement,
  col: number,
  row: number,
  cols: number,
  rows: number,
  showSubGrid: boolean
) {
  const ctx = loupeCanvas.getContext('2d');
  if (!ctx || sourceCanvas.width === 0 || sourceCanvas.height === 0) return;

  const cellW = sourceCanvas.width / Math.max(1, cols);
  const cellH = sourceCanvas.height / Math.max(1, rows);

  const sx = col * cellW;
  const sy = row * cellH;

  // Target loupe canvas aspect ratio matches the cell aspect ratio
  const maxDim = 260;
  const cellAspect = cellW / Math.max(1, cellH);
  const targetW = cellAspect >= 1 ? maxDim : Math.round(maxDim * cellAspect);
  const targetH = cellAspect >= 1 ? Math.round(maxDim / cellAspect) : maxDim;

  loupeCanvas.width = Math.max(80, targetW);
  loupeCanvas.height = Math.max(80, targetH);

  ctx.clearRect(0, 0, loupeCanvas.width, loupeCanvas.height);
  ctx.drawImage(
    sourceCanvas,
    sx,
    sy,
    cellW,
    cellH,
    0,
    0,
    loupeCanvas.width,
    loupeCanvas.height
  );

  if (showSubGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);

    // 2x2 sub-quadrant crosshairs
    ctx.beginPath();
    ctx.moveTo(loupeCanvas.width / 2, 0);
    ctx.lineTo(loupeCanvas.width / 2, loupeCanvas.height);
    ctx.moveTo(0, loupeCanvas.height / 2);
    ctx.lineTo(loupeCanvas.width, loupeCanvas.height / 2);
    ctx.stroke();

    // Subtle diagonals
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(loupeCanvas.width, loupeCanvas.height);
    ctx.moveTo(loupeCanvas.width, 0);
    ctx.lineTo(0, loupeCanvas.height);
    ctx.stroke();

    ctx.restore();
  }
}

