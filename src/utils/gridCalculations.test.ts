import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getColumnLetter,
  getA1Label,
  calculateGridCells,
  calculatePosterSheets,
  calculateMuralScale,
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
