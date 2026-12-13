import React, { useState, useEffect } from 'react';
import {
  ToolMode,
  UserSubscription,
  SavedGridSetup,
  GridConfig,
  SubscriptionPlan,
} from './types';
import { TopNavigation } from './components/TopNavigation';
import { CoreEditor } from './components/CoreEditor';
import { ChallengeView } from './components/ChallengeView';
import { InstagramSplitterModal } from './components/InstagramSplitterModal';
import { PosterSplitterModal } from './components/PosterSplitterModal';
import { PaintByNumberModal } from './components/PaintByNumberModal';
import { ColoringPageModal } from './components/ColoringPageModal';
import { PerspectiveGridModal } from './components/PerspectiveGridModal';
import { MuralCalculatorModal } from './components/MuralCalculatorModal';
import { WorksheetLibraryModal } from './components/WorksheetLibraryModal';
import { PricingModal } from './components/PricingModal';
import { AccountModal } from './components/AccountModal';
import { PrivacyTrustModal } from './components/PrivacyTrustModal';
import { FAQModal } from './components/FAQModal';
import { ChangelogModal } from './components/ChangelogModal';
import { ArtistStoriesModal } from './components/ArtistStoriesModal';

export const App: React.FC = () => {
  // Navigation & View Mode
  const [currentMode, setCurrentMode] = useState<ToolMode>(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') as ToolMode;
    return mode || 'editor';
  });

  // Subscription state
  const [subscription, setSubscription] = useState<UserSubscription>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_user_subscription');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      plan: 'free',
      status: 'none',
      trialDaysRemaining: 14,
      studentVerified: false,
    };
  });

  // Saved Grids
  const [savedGrids, setSavedGrids] = useState<SavedGridSetup[]>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_saved_grids');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 'default-8x8',
        name: 'Classical 8×8 Portrait Grid',
        createdAt: new Date().toISOString(),
        config: {
          rows: 8,
          columns: 8,
          lineColor: '#ef4444',
          lineThickness: 2,
          opacity: 0.85,
          showLabels: true,
          labelColor: '#ffffff',
          labelSize: 14,
          showDiagonals: false,
          showCenterCross: true,
          showRuler: false,
          backgroundColor: '#ffffff',
        },
      },
      {
        id: 'default-4x4-gold',
        name: 'Quick 4×4 Gold Contrast',
        createdAt: new Date().toISOString(),
        config: {
          rows: 4,
          columns: 4,
          lineColor: '#eab308',
          lineThickness: 3,
          opacity: 0.95,
          showLabels: true,
          labelColor: '#0f172a',
          labelSize: 16,
          showDiagonals: true,
          showCenterCross: true,
          showRuler: false,
          backgroundColor: '#ffffff',
        },
      },
    ];
  });

  // Active grid config (passed into poster modal or editor)
  const [activeGridConfig, setActiveGridConfig] = useState<GridConfig>({
    rows: 6,
    columns: 6,
    lineColor: '#ef4444',
    lineThickness: 2,
    opacity: 0.9,
    showLabels: true,
    labelColor: '#ffffff',
    labelSize: 14,
    showDiagonals: false,
    showCenterCross: false,
    showRuler: false,
    backgroundColor: '#ffffff',
  });

  // Modals state
  const [isPricingOpen, setIsPricingOpen] = useState<boolean>(false);
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [isFAQOpen, setIsFAQOpen] = useState<boolean>(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState<boolean>(false);
  const [isStoriesOpen, setIsStoriesOpen] = useState<boolean>(false);

  // Creative Pro Modals
  const [isInstagramOpen, setIsInstagramOpen] = useState<boolean>(false);
  const [isPosterOpen, setIsPosterOpen] = useState<boolean>(false);
  const [isPaintByNumberOpen, setIsPaintByNumberOpen] = useState<boolean>(false);
  const [isColoringPageOpen, setIsColoringPageOpen] = useState<boolean>(false);
  const [isPerspectiveOpen, setIsPerspectiveOpen] = useState<boolean>(false);
  const [isMuralOpen, setIsMuralOpen] = useState<boolean>(false);
  const [isWorksheetsOpen, setIsWorksheetsOpen] = useState<boolean>(false);

  // Persist subscription
  useEffect(() => {
    try {
      localStorage.setItem('thegridmaker_user_subscription', JSON.stringify(subscription));
    } catch {
      // ignore
    }
  }, [subscription]);

  // Persist saved grids
  useEffect(() => {
    try {
      localStorage.setItem('thegridmaker_saved_grids', JSON.stringify(savedGrids));
    } catch {
      // ignore
    }
  }, [savedGrids]);

  // Upgrade handler (Stripe simulation)
  const handleUpgrade = (plan: SubscriptionPlan) => {
    const isLifetime = plan === 'pro_lifetime';
    setSubscription({
      plan,
      status: isLifetime ? 'active' : 'trialing',
      trialDaysRemaining: 14,
      studentVerified: plan.startsWith('student'),
      currentPeriodEnd: 'October 31, 2027',
    });
  };

  const handleCancelSubscription = () => {
    setSubscription({
      plan: 'free',
      status: 'canceled',
      trialDaysRemaining: 0,
      studentVerified: false,
    });
  };

  const handleSaveGrid = (name: string, config: GridConfig) => {
    const newEntry: SavedGridSetup = {
      id: `grid-${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
      config,
    };
    setSavedGrids((prev) => [newEntry, ...prev]);
  };

  const handleDeleteGrid = (id: string) => {
    setSavedGrids((prev) => prev.filter((g) => g.id !== id));
  };

  const handleSelectMode = (mode: ToolMode) => {
    if (mode === 'instagram') {
      setIsInstagramOpen(true);
    } else if (mode === 'worksheets') {
      setIsWorksheetsOpen(true);
    } else {
      setCurrentMode(mode);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {/* Strict One-Row Three-Zone Top Navigation Bar */}
      <TopNavigation
        currentMode={currentMode}
        onSelectMode={handleSelectMode}
        subscription={subscription}
        onOpenPricing={() => setIsPricingOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
        onOpenFAQ={() => setIsFAQOpen(true)}
      />

      {/* Main View Port */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {currentMode === 'editor' && (
          <CoreEditor
            subscription={subscription}
            onOpenPricing={() => setIsPricingOpen(true)}
            onOpenPosterModal={() => setIsPosterOpen(true)}
            onOpenPaintByNumberModal={() => setIsPaintByNumberOpen(true)}
            onOpenColoringPageModal={() => setIsColoringPageOpen(true)}
            onOpenPerspectiveModal={() => setIsPerspectiveOpen(true)}
            onOpenMuralModal={() => setIsMuralOpen(true)}
            onOpenInstagramModal={() => setIsInstagramOpen(true)}
            savedGrids={savedGrids}
            onSaveGrid={handleSaveGrid}
            onLoadGrid={(cfg) => setActiveGridConfig(cfg)}
            onGridConfigChange={(cfg) => setActiveGridConfig(cfg)}
          />
        )}

        {currentMode === 'challenge' && (
          <ChallengeView
            subscription={subscription}
            onOpenPricing={() => setIsPricingOpen(true)}
            onBackToEditor={() => setCurrentMode('editor')}
          />
        )}
      </main>

      {/* Quiet Footer Links */}
      <footer className="bg-white border-t border-slate-200 py-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-800">TheGridMaker</span>
            <span>· Privacy-First Drawing Grid & Image-Splitting Tool</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <button
              onClick={() => setIsPrivacyOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Privacy & Trust
            </button>
            <button
              onClick={() => setIsFAQOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              FAQ
            </button>
            <button
              onClick={() => setIsStoriesOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Artist Stories
            </button>
            <button
              onClick={() => setIsChangelogOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Changelog
            </button>
            <button
              onClick={() => setIsPricingOpen(true)}
              className="hover:text-slate-900 transition-colors text-amber-700 font-semibold"
            >
              Pricing
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        subscription={subscription}
        onUpgrade={handleUpgrade}
      />

      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        subscription={subscription}
        savedGrids={savedGrids}
        onDeleteGrid={handleDeleteGrid}
        onOpenPricing={() => {
          setIsAccountOpen(false);
          setIsPricingOpen(true);
        }}
        onCancelSubscription={handleCancelSubscription}
      />

      <PrivacyTrustModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      <FAQModal
        isOpen={isFAQOpen}
        onClose={() => setIsFAQOpen(false)}
      />

      <ChangelogModal
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />

      <ArtistStoriesModal
        isOpen={isStoriesOpen}
        onClose={() => setIsStoriesOpen(false)}
      />

      {/* Pro Creative Tool Modals */}
      <InstagramSplitterModal
        isOpen={isInstagramOpen}
        onClose={() => setIsInstagramOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsInstagramOpen(false);
          setIsPricingOpen(true);
        }}
      />

      <PosterSplitterModal
        isOpen={isPosterOpen}
        onClose={() => setIsPosterOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsPosterOpen(false);
          setIsPricingOpen(true);
        }}
        gridConfig={activeGridConfig}
      />

      <PaintByNumberModal
        isOpen={isPaintByNumberOpen}
        onClose={() => setIsPaintByNumberOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsPaintByNumberOpen(false);
          setIsPricingOpen(true);
        }}
      />

      <ColoringPageModal
        isOpen={isColoringPageOpen}
        onClose={() => setIsColoringPageOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsColoringPageOpen(false);
          setIsPricingOpen(true);
        }}
      />

      <PerspectiveGridModal
        isOpen={isPerspectiveOpen}
        onClose={() => setIsPerspectiveOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsPerspectiveOpen(false);
          setIsPricingOpen(true);
        }}
      />

      <MuralCalculatorModal
        isOpen={isMuralOpen}
        onClose={() => setIsMuralOpen(false)}
      />

      <WorksheetLibraryModal
        isOpen={isWorksheetsOpen}
        onClose={() => setIsWorksheetsOpen(false)}
        subscription={subscription}
        onOpenPricing={() => {
          setIsWorksheetsOpen(false);
          setIsPricingOpen(true);
        }}
      />
    </div>
  );
};

export default App;
