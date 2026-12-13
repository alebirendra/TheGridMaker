/**
 * Core type definitions for TheGridMaker
 */

export type ToolMode =
  | 'editor'
  | 'instagram'
  | 'poster'
  | 'paint-by-number'
  | 'coloring-page'
  | 'worksheets'
  | 'challenge'
  | 'perspective'
  | 'mural-calc';

export interface GridConfig {
  rows: number;
  columns: number;
  lineColor: string;
  lineThickness: number; // 1 to 10 px
  opacity: number; // 0.1 to 1.0
  showLabels: boolean; // A1, B2...
  labelColor: string;
  labelSize: number; // relative font size
  showDiagonals: boolean;
  showCenterCross: boolean;
  showRuler: boolean;
  backgroundColor: string; // for blank grid paper mode
  lockSquareCells?: boolean;
}

export interface ReferenceFilterState {
  grayscale: boolean;
  valueLevels: number; // 0 = off, 2..8 = Notan / Value Study steps
  blur: number; // 0..10 px squint blur
  contrast: number; // 50..200 (%)
  brightness: number; // 50..150 (%)
  invert: boolean;
}

export interface CropState {
  x: number; // percentage 0 - 100
  y: number;
  width: number;
  height: number;
  aspectRatio: 'free' | '1:1' | '4:5' | '3:4' | '2:3' | '16:9';
}

export interface TransformState {
  rotation: number; // 0, 90, 180, 270
  straightenAngle: number; // -15 to +15 deg
  flipH: boolean;
  flipV: boolean;
}

export type SubscriptionPlan =
  | 'free'
  | 'pro_monthly'
  | 'pro_yearly'
  | 'pro_lifetime'
  | 'student_monthly'
  | 'student_yearly';

export interface UserSubscription {
  plan: SubscriptionPlan;
  status: 'active' | 'trialing' | 'canceled' | 'none';
  trialDaysRemaining: number;
  currentPeriodEnd?: string;
  studentVerified: boolean;
}

export interface SavedGridSetup {
  id: string;
  name: string;
  createdAt: string;
  config: GridConfig;
}

export interface SampleImage {
  id: string;
  title: string;
  category: 'Portrait' | 'Wildlife' | 'Still Life' | 'Architecture';
  url: string;
  defaultCols: number;
  defaultRows: number;
  description: string;
}

export interface PosterConfig {
  targetWidthInches: number;
  paperSize: 'letter' | 'a4' | 'legal' | 'tabloid' | 'a3';
  overlapMarginInches: number; // e.g. 0.5
  dpi: number; // 150 or 300
  includeCutTicks: boolean;
  includeGridContinuation: boolean;
  includeAssemblySheet: boolean;
  mirrorMode: boolean;
}

export interface PaintByNumberConfig {
  colorCount: number; // 8 - 24
  smoothing: number; // 1 - 5
  lineThickness: number;
  showNumbers: boolean;
  paletteType: 'vibrant' | 'muted' | 'monochrome' | 'auto';
}

export interface ColoringPageConfig {
  threshold: number; // edge sensitivity 10 - 90
  lineThickness: number; // 1 - 5
  detailLevel: 'bold' | 'balanced' | 'intricate';
  invertColors: boolean; // black lines on white vs white on black
}

export interface PerspectiveConfig {
  type: '1-point' | '2-point' | '3-point';
  horizonY: number; // 0 - 100%
  vp1X: number; // 0 - 100%
  vp2X: number;
  vp3Y: number;
  density: number; // 6 - 30 lines
  lineColor: string;
  opacity: number;
}
