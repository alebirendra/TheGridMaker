import React from 'react';
import { X, Quote, Star, Award } from 'lucide-react';

interface ArtistStoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORIES = [
  {
    name: 'Marcus Vance',
    role: 'Muralist & Public Artist',
    location: 'Portland, OR',
    story:
      'I scaled a 40-foot brick wall mural using TheGridMaker’s Mural Scale Calculator and Poster Splitter. Snapping chalk lines to the exact calculated inches saved my team over 14 hours of freehand measuring. It transferred without a millimeter of distortion.',
    tag: 'Mural Scaling',
  },
  {
    name: 'Sarah Lin, MFA',
    role: 'High School Art Teacher & Educator',
    location: 'Chicago, IL',
    story:
      'The custom Worksheet Maker revolutionized my classroom lesson prep. I generated 30 individualized worksheets with top reference photos and blank drawing grids in under two minutes, printed them for my class, and saw immediate improvements in student proportion accuracy.',
    tag: 'Art Education',
  },
  {
    name: 'Mateo Rossi',
    role: 'Botanical & Wildlife Illustrator',
    location: 'Florence, Italy',
    story:
      'Because I work with private client portrait commissions, knowing that zero bytes of their photos ever leave my local computer gives my clients total peace of mind. The high-res 4000px exports are razor sharp.',
    tag: 'Client Privacy',
  },
  {
    name: 'Chloe Rivera',
    role: 'Content Creator & Illustrator',
    location: 'Austin, TX',
    story:
      'The Instagram Splitter is hands down the cleanest tool out there. The reverse posting order numbers make assembling 3×3 profile carousels completely foolproof.',
    tag: 'Social Layouts',
  },
];

export const ArtistStoriesModal: React.FC<ArtistStoriesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">Artist Stories & Case Studies</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STORIES.map((story, i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      {story.tag}
                    </span>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 italic leading-relaxed">
                    "{story.story}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/80">
                  <h4 className="text-xs font-bold text-slate-900">{story.name}</h4>
                  <p className="text-[11px] text-slate-500">
                    {story.role} • {story.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
