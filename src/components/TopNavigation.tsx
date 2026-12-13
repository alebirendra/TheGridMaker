import React from 'react';
import { ShieldCheck, Sparkles, User, HelpCircle, BookOpen } from 'lucide-react';
import { UserSubscription, ToolMode } from '../types';

interface TopNavigationProps {
  currentMode: ToolMode;
  onSelectMode: (mode: ToolMode) => void;
  subscription: UserSubscription;
  onOpenPricing: () => void;
  onOpenAccount: () => void;
  onOpenPrivacy: () => void;
  onOpenFAQ: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  currentMode,
  onSelectMode,
  subscription,
  onOpenPricing,
  onOpenAccount,
  onOpenPrivacy,
  onOpenFAQ,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => onSelectMode('editor')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-slate-700 transition-colors text-left"
          >
            TheGridMaker
          </button>

          {/* Zone 2: 4-5 concise single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => onSelectMode('editor')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                currentMode === 'editor' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Grid Editor
            </button>

            <button
              onClick={() => onSelectMode('instagram')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                currentMode === 'instagram' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Instagram Splitter
            </button>

            <button
              onClick={() => onSelectMode('worksheets')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                currentMode === 'worksheets' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              Worksheets
            </button>

            <button
              onClick={() => onSelectMode('challenge')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                currentMode === 'challenge' ? 'text-slate-950 font-semibold' : ''
              }`}
            >
              30-Day Challenge
            </button>

            <button
              onClick={onOpenPricing}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 text-amber-700 font-semibold"
            >
              Plans & Pricing
            </button>
          </nav>

          {/* Zone 3: 1 primary action button + Privacy & Account affordance */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Quiet on-device privacy guarantee link */}
            <button
              onClick={onOpenPrivacy}
              title="100% Client-side canvas processing. Your images never leave your browser."
              className="hidden lg:flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-md transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-medium">100% On-Device</span>
            </button>

            <button
              onClick={onOpenFAQ}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
              title="Help & FAQ"
              aria-label="Help and FAQ"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenAccount}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
              title="Account & Saved Grids"
              aria-label="Account Settings and Saved Grids"
            >
              <User className="w-4 h-4" />
            </button>

            {isPro ? (
              <button
                onClick={onOpenAccount}
                className="px-3.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Pro Member</span>
              </button>
            ) : (
              <button
                onClick={onOpenPricing}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                Try Pro Free
              </button>
            )}
          </div>
        </div>

        {/* Mobile secondary quick-bar */}
        <div className="flex md:hidden items-center justify-between py-2 border-t border-slate-100 text-xs overflow-x-auto gap-3">
          <button
            onClick={() => onSelectMode('editor')}
            className={`whitespace-nowrap px-2 py-1 rounded ${
              currentMode === 'editor' ? 'bg-slate-200 font-semibold' : 'text-slate-600'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => onSelectMode('instagram')}
            className={`whitespace-nowrap px-2 py-1 rounded ${
              currentMode === 'instagram' ? 'bg-slate-200 font-semibold' : 'text-slate-600'
            }`}
          >
            Splitter
          </button>
          <button
            onClick={() => onSelectMode('worksheets')}
            className={`whitespace-nowrap px-2 py-1 rounded ${
              currentMode === 'worksheets' ? 'bg-slate-200 font-semibold' : 'text-slate-600'
            }`}
          >
            Worksheets
          </button>
          <button
            onClick={() => onSelectMode('challenge')}
            className={`whitespace-nowrap px-2 py-1 rounded ${
              currentMode === 'challenge' ? 'bg-slate-200 font-semibold' : 'text-slate-600'
            }`}
          >
            30-Day
          </button>
          <button
            onClick={onOpenPrivacy}
            className="whitespace-nowrap text-emerald-700 px-2 py-1"
          >
            Privacy
          </button>
        </div>
      </div>
    </header>
  );
};
