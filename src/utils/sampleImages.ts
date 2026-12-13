import { SampleImage } from '../types';
import portraitStudyImg from '../assets/images/sample_portrait_study_1793500263866.jpg';
import wildlifeTigerImg from '../assets/images/sample_wildlife_tiger_1793500265767.jpg';
import stillLifeFigsImg from '../assets/images/sample_still_life_botanical_1793500265828.jpg';
import gothicCathedralImg from '../assets/images/sample_urban_architecture_1793500265597.jpg';

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'portrait-study',
    title: 'Classical Portrait Study',
    category: 'Portrait',
    url: portraitStudyImg,
    defaultCols: 6,
    defaultRows: 8,
    description: 'Chiaroscuro studio lighting with rich facial planes for portraiture practice.',
  },
  {
    id: 'wildlife-tiger',
    title: 'Bengal Tiger Close-Up',
    category: 'Wildlife',
    url: wildlifeTigerImg,
    defaultCols: 8,
    defaultRows: 6,
    description: 'Symmetrical fur patterns and high detail whiskers for wildlife sketching.',
  },
  {
    id: 'still-life-figs',
    title: 'Antique Brass & Figs Still Life',
    category: 'Still Life',
    url: stillLifeFigsImg,
    defaultCols: 8,
    defaultRows: 6,
    description: 'Painterly Caravaggio drapery, organic halved fruit, and metallic luster.',
  },
  {
    id: 'gothic-cathedral',
    title: 'Gothic Cathedral Rose Window',
    category: 'Architecture',
    url: gothicCathedralImg,
    defaultCols: 6,
    defaultRows: 8,
    description: 'Intricate architectural stone tracery, arches, and structural perspective.',
  },
];
