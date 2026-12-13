/**
 * 30-Day Grid Drawing Challenge Prompts & Logic
 */

export interface ChallengeDay {
  day: number;
  title: string;
  gridSize: string;
  technique: string;
  tip: string;
  category: 'Fundamentals' | 'Proportions' | 'Textures' | 'Complex Forms' | 'Master Studies';
  freeTier: boolean;
}

export const CHALLENGE_DAYS: ChallengeDay[] = [
  {
    day: 1,
    title: 'Sphere & Value Scale',
    gridSize: '3x3',
    technique: 'Form Shading & Cross-contour',
    tip: 'Observe how the light source dictates the crescent shadow in cell B2.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 2,
    title: 'Coffee Mug Contour',
    gridSize: '3x3',
    technique: 'Ellipses & Symmetrical Ratios',
    tip: 'Ensure the top oval curve matches the bottom curve without flattening.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 3,
    title: 'Apple with Stem & Droplet',
    gridSize: '4x4',
    technique: 'Organic Curves & Negative Space',
    tip: 'Look at empty outer cells (A1, D1) to gauge the curve angle of the fruit contour.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 4,
    title: 'Faceted Crystal & Prism',
    gridSize: '4x4',
    technique: 'Sharp Hard Edges & Planar Values',
    tip: 'Anchor straight diagonal intersections exactly where they cross grid lines.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 5,
    title: 'Maple Leaf & Vein Network',
    gridSize: '4x4',
    technique: 'Branching Hierarchy & Silhouette',
    tip: 'Mark the 5 main vein tips on the grid borders before drawing the serrated edges.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 6,
    title: 'Vintage Key',
    gridSize: '4x4',
    technique: 'Ornate Filigree & Alignment',
    tip: 'Measure the key shaft against the central vertical grid line.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 7,
    title: 'Realistic Human Eye',
    gridSize: '5x5',
    technique: 'Iris Concentric Circles & Tear Duct',
    tip: 'Find the pupil center in cell C3; build radial fibers outwards.',
    category: 'Fundamentals',
    freeTier: true,
  },
  {
    day: 8,
    title: 'Nose from 3/4 Angle',
    gridSize: '5x5',
    technique: 'Subtle Value Transitions & Cartilage',
    tip: 'Avoid harsh outline strokes; define the bridge using soft side values.',
    category: 'Proportions',
    freeTier: false,
  },
  {
    day: 9,
    title: 'Lips & Expression',
    gridSize: '5x5',
    technique: 'Philtrum & Vermilion Border',
    tip: 'The center line of the mouth is undulating, not straight.',
    category: 'Proportions',
    freeTier: false,
  },
  {
    day: 10,
    title: 'Anatomy of the Human Ear',
    gridSize: '5x5',
    technique: 'Helix & Concha Overlaps',
    tip: 'The ear tilts backwards matching the jawline angle.',
    category: 'Proportions',
    freeTier: false,
  },
  {
    day: 11,
    title: 'Hand in Relaxed Grip',
    gridSize: '6x6',
    technique: 'Knuckle Arch & Foreshortening',
    tip: 'Fingers are not equal length; trace the stepped arc across row D.',
    category: 'Proportions',
    freeTier: false,
  },
  {
    day: 12,
    title: 'Draped Linen Fabric',
    gridSize: '6x6',
    technique: 'Pipe & Drop Folds',
    tip: 'Gravity anchors each fold at pinch points along the top cells.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 13,
    title: 'Weathered Oak Tree Bark',
    gridSize: '6x6',
    technique: 'Stippling, Directional Hatching',
    tip: 'Alternate deep vertical crevices with raised plateau highlights.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 14,
    title: 'Water Droplets on Glass',
    gridSize: '6x6',
    technique: 'Refraction & Caustic Glow',
    tip: 'Notice how the highlight is on top while the caustic glow pools at the bottom.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 15,
    title: 'Peeling Citrus Fruit',
    gridSize: '6x6',
    technique: 'Pith Texture & Translucent Pulp',
    tip: 'Vary line weight between the leathery skin and the delicate pith.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 16,
    title: 'Polished Chrome Sphere',
    gridSize: '6x6',
    technique: 'High-Contrast Reflection Mapping',
    tip: 'Distorted room reflections warp around the spherical grid curves.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 17,
    title: 'Feather & Quill Structure',
    gridSize: '6x6',
    technique: 'Micro Barbs & Central Rachis',
    tip: 'Draw the graceful curve of the central shaft first before adding fine vanes.',
    category: 'Textures',
    freeTier: false,
  },
  {
    day: 18,
    title: 'Barn Owl Portrait',
    gridSize: '8x8',
    technique: 'Heart-shaped Facial Disc & Symmetry',
    tip: 'Use diagonal cross-checks to keep the eyes precisely level across cell row D.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 19,
    title: 'Canine / Wolf Profile',
    gridSize: '8x8',
    technique: 'Muzzle Angle & Fur Direction',
    tip: 'Pay attention to where the skull plane breaks toward the snout.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 20,
    title: 'Seashell Spiral (Nautilus)',
    gridSize: '8x8',
    technique: 'Logarithmic Spiral & Chamber Dividers',
    tip: 'Calculate the expanding chamber width using the cell coordinates.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 21,
    title: 'Mechanical Watch Movement',
    gridSize: '8x8',
    technique: 'Gear Teeth & Layered Depths',
    tip: 'Work from background balance wheel to foreground brass bridge.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 22,
    title: 'Architectural Gothic Arch',
    gridSize: '8x8',
    technique: 'Tracery, Cusps & Two-Point Precision',
    tip: 'Match the springing points of the arch along the middle horizontal grid line.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 23,
    title: 'Vintage Bicycle',
    gridSize: '8x8',
    technique: 'Frame Triangulation & Wheel Ellipses',
    tip: 'Double-check wheel hubs are centered on their corresponding grid junctions.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 24,
    title: 'Bonsai Tree Silhouette',
    gridSize: '8x8',
    technique: 'Negative Space & Asymmetric Balance',
    tip: 'Step back to ensure the trunk movement balances the foliage pads.',
    category: 'Complex Forms',
    freeTier: false,
  },
  {
    day: 25,
    title: "Vermeer's Pearl Earring Study",
    gridSize: '10x10',
    technique: 'Chiaroscuro & Soft Edges',
    tip: 'Keep the background dark to make the turban highlight in C2 pop.',
    category: 'Master Studies',
    freeTier: false,
  },
  {
    day: 26,
    title: "Da Vinci's Drapery Study",
    gridSize: '10x10',
    technique: 'Gouache Highlights on Toned Ground',
    tip: 'Map the apex of each fold before rendering midtones.',
    category: 'Master Studies',
    freeTier: false,
  },
  {
    day: 27,
    title: "Hokusai's Wave Crest",
    gridSize: '10x10',
    technique: 'Dynamic Claw Foam & Linear Rhythm',
    tip: 'Capture the sweeping spiral motion from bottom left to top right.',
    category: 'Master Studies',
    freeTier: false,
  },
  {
    day: 28,
    title: "Michelangelo's Hand of Adam",
    gridSize: '10x10',
    technique: 'Tension, Anatomical Tendons & Gesture',
    tip: 'Focus on the critical gap between index fingertips in cell E5.',
    category: 'Master Studies',
    freeTier: false,
  },
  {
    day: 29,
    title: 'Full Classical Portrait',
    gridSize: '12x12',
    technique: 'Unified Proportions & High Fidelity',
    tip: 'Check diagonal alignments from chin tip through nose to forehead.',
    category: 'Master Studies',
    freeTier: false,
  },
  {
    day: 30,
    title: 'Masterpiece Self-Chosen Capstone',
    gridSize: '12x12+',
    technique: 'Full Grid Method Mastery',
    tip: 'Apply everything learned: negative space, value hierarchy, and precision scaling.',
    category: 'Master Studies',
    freeTier: false,
  },
];

/**
 * Calculates user streak based on completed days
 */
export function calculateChallengeStats(completedDays: number[]): {
  completedCount: number;
  totalDays: number;
  progressPercent: number;
  streak: number;
  isEligibleForCertificate: boolean;
} {
  const uniqueDays = Array.from(new Set(completedDays.filter((d) => d >= 1 && d <= 30)));
  uniqueDays.sort((a, b) => a - b);

  let currentStreak = 0;
  if (uniqueDays.length > 0) {
    // Consecutive days count from the end of sequence
    let count = 1;
    for (let i = uniqueDays.length - 1; i > 0; i--) {
      if (uniqueDays[i] === uniqueDays[i - 1] + 1) {
        count++;
      } else {
        break;
      }
    }
    currentStreak = count;
  }

  const completedCount = uniqueDays.length;
  const totalDays = 30;
  const progressPercent = Math.round((completedCount / totalDays) * 100);
  const isEligibleForCertificate = completedCount >= 30;

  return {
    completedCount,
    totalDays,
    progressPercent,
    streak: currentStreak,
    isEligibleForCertificate,
  };
}
