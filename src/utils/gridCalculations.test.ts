import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getColumnLetter,
  getA1Label,
  calculateGridCells,
  calculatePosterSheets,
  calculateMuralScale,
  calculateSquareGridRows,
  calculateCenteredCrop,
  findCellAtPoint,
  getNextCellCoord,
  posterizeValue,
} from './gridCalculations';
import { calculateChallengeStats, CHALLENGE_DAYS } from './challengeLogic';

test('getColumnLetter correctly formats zero-indexed columns into letters', () => {
  assert.equal(getColumnLetter(0), 'A');
  assert.equal(getColumnLetter(1), 'B');
  assert.equal(getColumnLetter(25), 'Z');
  assert.equal(getColumnLetter(26), 'AA');
  assert.equal(getColumnLetter(27), 'AB');
});

test('getA1Label generates correct 1-indexed cell label', () => {
  assert.equal(getA1Label(0, 0), 'A1');
  assert.equal(getA1Label(2, 4), 'C5');
  assert.equal(getA1Label(26, 9), 'AA10');
});

test('calculateGridCells computes correct count and bounds', () => {
  const cells = calculateGridCells(1000, 800, 4, 4);
  assert.equal(cells.length, 16);
  assert.equal(cells[0].x, 0);
  assert.equal(cells[0].y, 0);
  assert.equal(cells[0].width, 250);
  assert.equal(cells[0].height, 200);
  assert.equal(cells[0].label, 'A1');

  // Last cell
  const lastCell = cells[15];
  assert.equal(lastCell.col, 3);
  assert.equal(lastCell.row, 3);
  assert.equal(lastCell.label, 'D4');
});

test('calculatePosterSheets partitions large image into pages with margins', () => {
  // 1200x800 image printed 34 inches wide on 8.5x11 inch Letter paper (printable width 7.5 after 0.5 margin)
  const result = calculatePosterSheets(1200, 800, 34, 'letter', 0.5, 150);
  assert.ok(result.totalSheetsX >= 4);
  assert.ok(result.totalSheetsY >= 2);
  assert.equal(result.totalSheets, result.totalSheetsX * result.totalSheetsY);
  assert.ok(result.scaleFactor > 0);
});

test('calculateMuralScale computes scale factors and detects aspect ratio mismatch', () => {
  // Reference 10x10, wall 100x100 -> 10x scale, matching aspect
  const matched = calculateMuralScale(10, 10, 100, 100, 10, 10);
  assert.equal(matched.scaleFactor, 10);
  assert.equal(matched.aspectRatioMismatch, false);

  // Reference 10x10, wall 200x100 -> mismatched aspect
  const mismatched = calculateMuralScale(10, 10, 200, 100, 10, 10);
  assert.equal(mismatched.aspectRatioMismatch, true);
});

test('calculateChallengeStats handles empty, partial, and 30-day completed states', () => {
  const empty = calculateChallengeStats([]);
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.progressPercent, 0);
  assert.equal(empty.isEligibleForCertificate, false);

  const partial = calculateChallengeStats([1, 2, 3, 4, 5]);
  assert.equal(partial.completedCount, 5);
  assert.equal(partial.progressPercent, 17);
  assert.equal(partial.streak, 5);
  assert.equal(partial.isEligibleForCertificate, false);

  const allThirty = Array.from({ length: 30 }, (_, i) => i + 1);
  const full = calculateChallengeStats(allThirty);
  assert.equal(full.completedCount, 30);
  assert.equal(full.progressPercent, 100);
  assert.equal(full.streak, 30);
  assert.equal(full.isEligibleForCertificate, true);

  assert.equal(CHALLENGE_DAYS.length, 30);
});

test('calculateSquareGridRows returns row count yielding square cells', () => {
  // 1200x900 (4:3) with 8 columns -> cellWidth = 150 -> 900/150 = 6 rows
  assert.equal(calculateSquareGridRows(1200, 900, 8), 6);
  // 1000x1000 square with 5 columns -> 5 rows
  assert.equal(calculateSquareGridRows(1000, 1000, 5), 5);
  // Extreme narrow image still clamps >= 1
  assert.equal(calculateSquareGridRows(1000, 50, 10), 1);
});

test('calculateCenteredCrop computes accurate aspect ratio crop percentages', () => {
  // 1200x900 cropped to 1:1 -> width 75%, height 100%, x offset 12.5%
  const sq = calculateCenteredCrop(1200, 900, '1:1');
  assert.equal(sq.width, 75);
  assert.equal(sq.height, 100);
  assert.equal(sq.x, 12.5);
  assert.equal(sq.y, 0);

  // 1200x900 cropped to 16:9 -> width 100%, height ~56.25%
  const wide = calculateCenteredCrop(1200, 900, '16:9');
  assert.equal(wide.width, 100);
  assert.equal(wide.height, 75);
  assert.equal(wide.y, 12.5);

  // Free returns full frame
  assert.deepEqual(calculateCenteredCrop(1200, 900, 'free'), {
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  });
});

test('findCellAtPoint maps coordinates to A1 cell and handles out-of-bounds', () => {
  assert.deepEqual(findCellAtPoint(10, 10, 800, 600, 4, 3), {
    col: 0,
    row: 0,
    label: 'A1',
  });
  assert.deepEqual(findCellAtPoint(799, 599, 800, 600, 4, 3), {
    col: 3,
    row: 2,
    label: 'D3',
  });
  assert.equal(findCellAtPoint(-5, 10, 800, 600, 4, 3), null);
  assert.equal(findCellAtPoint(900, 10, 800, 600, 4, 3), null);
});

test('getNextCellCoord advances in reading order and directional arrows', () => {
  // Wraps end of row to next row
  assert.deepEqual(getNextCellCoord(2, 0, 3, 3, 'next'), { col: 0, row: 1 });
  // Wraps final cell back to A1
  assert.deepEqual(getNextCellCoord(2, 2, 3, 3, 'next'), { col: 0, row: 0 });
  // Prev from A1 wraps to final cell
  assert.deepEqual(getNextCellCoord(0, 0, 3, 3, 'prev'), { col: 2, row: 2 });
  // Arrow clamping
  assert.deepEqual(getNextCellCoord(0, 0, 3, 3, 'left'), { col: 0, row: 0 });
  assert.deepEqual(getNextCellCoord(1, 1, 3, 3, 'down'), { col: 1, row: 2 });
});

test('posterizeValue quantizes luminance into discrete Notan steps', () => {
  // 2 levels (pure black and white Notan)
  assert.equal(posterizeValue(10, 2), 0);
  assert.equal(posterizeValue(240, 2), 255);
  // 3 levels (0, 128, 255)
  assert.equal(posterizeValue(0, 3), 0);
  assert.equal(posterizeValue(128, 3), 128);
  assert.equal(posterizeValue(255, 3), 255);
});

