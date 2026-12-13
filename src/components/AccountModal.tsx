import React from 'react';
import { X, Sparkles, User, Calendar, Bookmark, Trash2, ExternalLink } from 'lucide-react';
import { UserSubscription, SavedGridSetup } from '../types';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  savedGrids: SavedGridSetup[];
  onDeleteGrid: (id: string) => void;
  onOpenPricing: () => void;
  onCancelSubscription: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  subscription,
  savedGrids,
  onDeleteGrid,
  onOpenPricing,
  onCancelSubscription,
}) => {
  if (!isOpen) return null;

  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">Account & Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Subscription Status Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Current Plan
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  isPro ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {subscription.plan.toUpperCase().replace('_', ' ')}
              </span>
            </div>

            {subscription.status === 'trialing' ? (
              <div className="space-y-1">
                <div className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Pro 14-Day Free Trial Active</span>
                </div>
                <p className="text-xs text-slate-500">
                  {subscription.trialDaysRemaining} days remaining in your trial. No charges today.
                </p>
              </div>
            ) : subscription.status === 'active' ? (
              <div className="space-y-1">
                <div className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Pro Membership Active</span>
                </div>
                <p className="text-xs text-slate-500">
                  Renews on {subscription.currentPeriodEnd || 'October 31, 2027'}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-base font-bold text-slate-900">Free Tier</div>
                <p className="text-xs text-slate-500">
                  Standard 1600px exports and core grid tools.
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 flex items-center gap-3">
              {isPro ? (
                <button
                  onClick={onCancelSubscription}
                  className="text-xs text-red-600 hover:text-red-700 font-medium"
                >
                  Cancel Subscription (Stripe Portal)
                </button>
              ) : (
                <button
                  onClick={onOpenPricing}
                  className="text-xs text-amber-700 hover:underline font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upgrade to Pro Plan</span>
                </button>
              )}
            </div>
          </div>

          {/* Saved Grids Setup Management */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-slate-600" />
                <span>Saved Grid Presets ({savedGrids.length})</span>
              </h3>
            </div>

            {savedGrids.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {savedGrids.map((grid) => (
                  <div
                    key={grid.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{grid.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {grid.config.columns} cols × {grid.config.rows} rows •{' '}
                        {grid.config.lineColor} • {grid.config.lineThickness}px line
                      </p>
                    </div>
                    <button
                      onClick={() => onDeleteGrid(grid.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded"
                      title="Delete preset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 p-4 bg-slate-50 rounded-lg text-center border border-dashed border-slate-200">
                You haven't saved any custom grid setups yet. You can save configurations in the Grid
                Editor under "Labels & Presets".
              </p>
            )}
          </div>

          {/* Privacy & Storage Transparency */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs text-emerald-900 space-y-1">
            <span className="font-bold block">100% On-Device Privacy:</span>
            <p className="text-[11px] text-emerald-800">
              Your images, drawings, and canvas data are never uploaded to any server. Only your plan
              preferences and saved grid matrices are saved in your local device storage.
            </p>
          </div>
        </div>

        {/* Footer */}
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
