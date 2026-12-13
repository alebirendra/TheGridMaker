import jsPDF from 'jspdf';
import { getA1Label } from './gridCalculations';

export interface WorksheetPack {
  id: string;
  title: string;
  theme: string;
  count: number;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  sampleWorksheets: {
    title: string;
    cols: number;
    rows: number;
    tip: string;
    imageUrl?: string;
  }[];
}

export const WORKSHEET_PACKS: WorksheetPack[] = [
  {
    id: 'pack-portraits',
    title: 'Portraits & Facial Features',
    theme: 'Portraits',
    count: 12,
    difficulty: 'Intermediate',
    description: 'Master proportions of eyes, noses, lips, and facial symmetry.',
    sampleWorksheets: [
      { title: 'Classical Female Profile', cols: 6, rows: 8, tip: 'Keep jaw angle aligned across cell C5.' },
      { title: '3/4 View Eye & Eyebrow Study', cols: 4, rows: 4, tip: 'Check the horizontal iris axis in B2.' },
      { title: 'Elderly Expression with Character Lines', cols: 6, rows: 8, tip: 'Map deep shadow creases along row 4.' },
    ],
  },
  {
    id: 'pack-wildlife',
    title: 'Wildlife & Predators',
    theme: 'Wildlife',
    count: 10,
    difficulty: 'Intermediate',
    description: 'Sketch ferocious tigers, majestic eagles, and fur textures.',
    sampleWorksheets: [
      { title: 'Bengal Tiger Face', cols: 8, rows: 6, tip: 'Align white snout whiskers symmetrically.' },
      { title: 'Bald Eagle Head Profile', cols: 6, rows: 6, tip: 'Notice the sharp hook curve in cell C3.' },
      { title: 'Stalking Wolf in Snow', cols: 8, rows: 6, tip: 'Observe the shoulder hump in row B.' },
    ],
  },
  {
    id: 'pack-masterpieces',
    title: 'Masterpieces & Museum Studies',
    theme: 'Fine Art',
    count: 12,
    difficulty: 'Advanced',
    description: 'Reproduce timeless classical works using the authentic grid method.',
    sampleWorksheets: [
      { title: "Vermeer's Girl with a Pearl Earring", cols: 8, rows: 8, tip: 'Drop the bright pearl highlight in D4.' },
      { title: "Hokusai's Great Wave off Kanagawa", cols: 8, rows: 6, tip: 'Follow the spiral curve across rows B through D.' },
      { title: "Da Vinci's Vitruvian Proportions", cols: 8, rows: 8, tip: 'Check the central navel at the square midpoint.' },
    ],
  },
  {
    id: 'pack-architecture',
    title: 'Urban Architecture & Landmarks',
    theme: 'Architecture',
    count: 10,
    difficulty: 'Intermediate',
    description: 'Arches, columns, domes, and perspective alignment practice.',
    sampleWorksheets: [
      { title: 'Gothic Cathedral Rose Window', cols: 6, rows: 8, tip: 'Find the radial masonry center in C4.' },
      { title: 'Roman Colosseum Arches', cols: 8, rows: 6, tip: 'Keep repeating column capitals level.' },
      { title: 'Eiffel Tower Lattice', cols: 6, rows: 10, tip: 'Taper the steel spire evenly toward the top.' },
    ],
  },
  {
    id: 'pack-botany',
    title: 'Botany, Florals & Trees',
    theme: 'Nature',
    count: 8,
    difficulty: 'Beginner',
    description: 'Delicate petals, branching foliage, and leaf vein networks.',
    sampleWorksheets: [
      { title: 'Botanical Rose in Bloom', cols: 5, rows: 5, tip: 'Spiral outward from tightly curled bud in C3.' },
      { title: 'Ancient Gnarled Oak', cols: 6, rows: 6, tip: 'Balance root flares against outer canopy.' },
    ],
  },
  {
    id: 'pack-still-life',
    title: 'Classical Still Life & Household Objects',
    theme: 'Objects',
    count: 8,
    difficulty: 'Beginner',
    description: 'Pitchers, fruit baskets, books, and glass refractions.',
    sampleWorksheets: [
      { title: 'Antique Brass Pitcher & Figs', cols: 6, rows: 6, tip: 'Ensure pitcher base ellipse is rounded.' },
      { title: 'Vintage Kerosene Lantern', cols: 5, rows: 7, tip: 'Keep glass chimney straight vertical.' },
    ],
  },
  {
    id: 'pack-anime',
    title: 'Anime, Manga & Character Design',
    theme: 'Comics',
    count: 10,
    difficulty: 'Beginner',
    description: 'Stylized proportions, expressive eyes, hair spikes, and gestures.',
    sampleWorksheets: [
      { title: 'Stylized Shonen Hero', cols: 6, rows: 6, tip: 'Keep eye heights perfectly leveled.' },
      { title: 'Mecha Cyber Helmet', cols: 6, rows: 6, tip: 'Match angular visor planes across center line.' },
    ],
  },
  {
    id: 'pack-anatomy',
    title: 'Human Anatomy & Gestures',
    theme: 'Anatomy',
    count: 8,
    difficulty: 'Advanced',
    description: 'Hand foreshortening, skull planar angles, and torso muscles.',
    sampleWorksheets: [
      { title: 'Anatomical Hand Study', cols: 6, rows: 6, tip: 'Trace the curved arch of the knuckle heads.' },
      { title: 'Human Skull Planar Angles', cols: 5, rows: 6, tip: 'Lock cheekbone arch into row C.' },
    ],
  },
  {
    id: 'pack-vehicles',
    title: 'Classic Cars & Locomotives',
    theme: 'Vehicles',
    count: 6,
    difficulty: 'Intermediate',
    description: 'Wheel ellipses, aerodynamic bodies, and metal reflections.',
    sampleWorksheets: [
      { title: '1960s Sports Roadster', cols: 8, rows: 4, tip: 'Front and rear wheels must touch bottom line.' },
    ],
  },
  {
    id: 'pack-pets',
    title: 'Domestic Animals & Pets',
    theme: 'Pets',
    count: 8,
    difficulty: 'Beginner',
    description: 'Friendly dogs, sleeping kittens, and playful horses.',
    sampleWorksheets: [
      { title: 'Golden Retriever Pup', cols: 6, rows: 6, tip: 'Place floppy ears at equal outer quadrant.' },
    ],
  },
  {
    id: 'pack-landscapes',
    title: 'Natural Mountain & Ocean Scapes',
    theme: 'Landscapes',
    count: 8,
    difficulty: 'Intermediate',
    description: 'Mountain ridge lines, sea cliffs, and cloud masses.',
    sampleWorksheets: [
      { title: 'Alpine Peak & Reflection Lake', cols: 8, rows: 6, tip: 'Symmetrical shoreline division across row D.' },
    ],
  },
  {
    id: 'pack-geometry',
    title: 'Geometric & Mandala Forms',
    theme: 'Geometry',
    count: 6,
    difficulty: 'Beginner',
    description: 'Fractal patterns, platonic solids, and Celtic knots.',
    sampleWorksheets: [
      { title: 'Twelve-Pointed Sacred Mandala', cols: 6, rows: 6, tip: 'Use concentric circular intersections.' },
    ],
  },
];

/**
 * Generates a clean, print-ready PDF worksheet with top reference + bottom blank drawing grid
 */
export async function generateWorksheetPDF({
  title,
  studentName = '',
  date = '',
  cols = 5,
  rows = 5,
  referenceCanvas,
  tip = 'Draw each cell one square at a time. Pay attention to where outlines cross the grid borders.',
}: {
  title: string;
  studentName?: string;
  date?: string;
  cols: number;
  rows: number;
  referenceCanvas?: HTMLCanvasElement;
  tip?: string;
}): Promise<void> {
  // Standard Letter page: 8.5 x 11 inches
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: [8.5, 11],
  });

  // Top Title Bar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('TheGridMaker – Drawing Practice Worksheet', 0.6, 0.7);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Subject: ${title}`, 0.6, 0.95);

  // Student Info Header Fields
  doc.setDrawColor(203, 213, 225);
  doc.line(4.5, 0.7, 6.2, 0.7);
  doc.setFontSize(9);
  doc.text('Student:', 4.0, 0.7);
  if (studentName) {
    doc.text(studentName, 4.6, 0.68);
  }

  doc.line(6.9, 0.7, 8.0, 0.7);
  doc.text('Date:', 6.5, 0.7);
  if (date) {
    doc.text(date, 7.0, 0.68);
  }

  // Instructions & Tip banner
  doc.setFillColor(248, 250, 252);
  doc.rect(0.6, 1.1, 7.3, 0.45, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'italic');
  doc.text(`Tip: ${tip}`, 0.75, 1.35);

  // Layout bounds:
  // Top reference box: 0.6 to 7.9 width (7.3 wide), Y: 1.7 to 5.7 (4.0 height)
  // Bottom blank box: 0.6 to 7.9 width, Y: 6.2 to 10.2 (4.0 height)
  const boxW = 5.2;
  const boxH = 4.0;
  const startX = (8.5 - boxW) / 2;

  // TOP SECTION: Reference Image with Grid
  const topY = 1.7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`1. REFERENCE GRID (${cols} × ${rows})`, startX, topY - 0.1);

  if (referenceCanvas) {
    const imgData = referenceCanvas.toDataURL('image/jpeg', 0.95);
    doc.addImage(imgData, 'JPEG', startX, topY, boxW, boxH);
  } else {
    doc.setFillColor(241, 245, 249);
    doc.rect(startX, topY, boxW, boxH, 'F');
  }

  // Draw grid lines and labels on reference box
  drawDocGrid(doc, startX, topY, boxW, boxH, cols, rows, true);

  // BOTTOM SECTION: Blank Grid for Student Drawing
  const bottomY = 6.3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(`2. YOUR DRAWING CANVAS (Draw matching cells here)`, startX, bottomY - 0.1);

  doc.setFillColor(255, 255, 255);
  doc.rect(startX, bottomY, boxW, boxH, 'F');
  drawDocGrid(doc, startX, bottomY, boxW, boxH, cols, rows, true);

  // Footer stamp
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Created with TheGridMaker • 100% Privacy-First Client-Side Processing • thegridmaker.app', 0.6, 10.7);

  doc.save(`TheGridMaker_Worksheet_${title.replace(/\s+/g, '_')}.pdf`);
}

function drawDocGrid(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  showLabels: boolean
) {
  const cellW = w / cols;
  const cellH = h / rows;

  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.015);
  doc.rect(x, y, w, h);

  // Vertical lines
  for (let c = 1; c < cols; c++) {
    const lx = x + c * cellW;
    doc.line(lx, y, lx, y + h);
  }

  // Horizontal lines
  for (let r = 1; r < rows; r++) {
    const ly = y + r * cellH;
    doc.line(x, ly, x + w, ly);
  }

  // Labels
  if (showLabels) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const label = getA1Label(c, r);
        const cx = x + c * cellW + cellW / 2;
        const cy = y + r * cellH + cellH / 2 + 0.03;
        doc.text(label, cx, cy, { align: 'center' });
      }
    }
  }
}
