import React, { useState, useEffect } from 'react';
import {
  Award,
  Sparkles,
  CheckCircle2,
  Calendar,
  Lock,
  Download,
  Flame,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { UserSubscription } from '../types';
import { CHALLENGE_DAYS, calculateChallengeStats, ChallengeDay } from '../utils/challengeLogic';
import { generateCertificatePDF } from '../utils/certificateGenerator';

interface ChallengeViewProps {
  subscription: UserSubscription;
  onOpenPricing: () => void;
  onBackToEditor: () => void;
}

export const ChallengeView: React.FC<ChallengeViewProps> = ({
  subscription,
  onOpenPricing,
  onBackToEditor,
}) => {
  const isPro = subscription.status === 'active' || subscription.status === 'trialing';

  const [completedDays, setCompletedDays] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('thegridmaker_challenge_completed');
      return saved ? JSON.parse(saved) : [1, 2];
    } catch {
      return [1, 2];
    }
  });

  const [selectedDay, setSelectedDay] = useState<ChallengeDay>(CHALLENGE_DAYS[0]);
  const [artistNameInput, setArtistNameInput] = useState<string>('Elena Miller');
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('thegridmaker_challenge_completed', JSON.stringify(completedDays));
    } catch {
      // ignore
    }
  }, [completedDays]);

  const stats = calculateChallengeStats(completedDays);

  const toggleDayCompletion = (dayNumber: number) => {
    if (dayNumber > 7 && !isPro) {
      onOpenPricing();
      return;
    }

    setCompletedDays((prev) => {
      if (prev.includes(dayNumber)) {
        return prev.filter((d) => d !== dayNumber);
      } else {
        return [...prev, dayNumber];
      }
    });
  };

  const handleDownloadCertificate = () => {
    generateCertificatePDF(artistNameInput, new Date().toLocaleDateString());
    setShowCertificateModal(false);
  };

  return (
    <div className="flex-1 bg-slate-50 overflow-y-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                <Calendar className="w-4 h-4" />
                <span>30-Day Grid Drawing Intensive</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Master Proportions & The Grid Method
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl mt-1.5">
                From foundational spheres to complex Renaissance chiaroscuro portraits. Days 1–7
                are free for all artists; Days 8–30 require Pro membership.
              </p>
            </div>

            {/* Streak & Stats Box */}
            <div className="flex items-center gap-4 bg-slate-800/80 p-4 rounded-xl border border-slate-700 shrink-0">
              <div className="flex items-center gap-2 pr-4 border-r border-slate-700">
                <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
                <div>
                  <div className="text-xl font-bold font-mono text-white">{stats.streak} Days</div>
                  <div className="text-[11px] text-slate-400">Current Streak</div>
                </div>
              </div>

              <div>
                <div className="text-xl font-bold font-mono text-white">
                  {stats.completedCount} / 30
                </div>
                <div className="text-[11px] text-slate-400">
                  Completed ({stats.progressPercent}%)
                </div>
              </div>

              {stats.isEligibleForCertificate ? (
                <button
                  onClick={() => setShowCertificateModal(true)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 ml-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Claim Certificate</span>
                </button>
              ) : (
                <button
                  onClick={() => setShowCertificateModal(true)}
                  className="px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white border border-slate-600 rounded-lg transition-colors ml-2"
                >
                  Preview Certificate
                </button>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-6 w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.max(5, stats.progressPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: 30-Day Interactive Calendar */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Program Schedule (30 Days)</h2>
              <span className="text-xs text-slate-500">
                Click any day to inspect prompt or toggle completion
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CHALLENGE_DAYS.map((day) => {
                const isCompleted = completedDays.includes(day.day);
                const isLocked = day.day > 7 && !isPro;
                const isSelected = selectedDay.day === day.day;

                return (
                  <div
                    key={day.day}
                    onClick={() => {
                      setSelectedDay(day);
                      if (isLocked) onOpenPricing();
                    }}
                    className={`relative p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-slate-900 bg-white ring-2 ring-slate-900/10 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        Day {day.day}
                      </span>
                      {isLocked ? (
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-300" />
                      )}
                    </div>

                    <h3 className="text-xs font-semibold text-slate-800 line-clamp-1 mb-1">
                      {day.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Grid: {day.gridSize} • {day.category}
                    </p>

                    {/* Completion checkbox button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDayCompletion(day.day);
                      }}
                      className={`mt-2 w-full py-1 text-[11px] font-medium rounded transition-colors ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : isLocked
                          ? 'bg-slate-100 text-slate-400'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isCompleted ? 'Completed ✓' : isLocked ? 'Unlock Pro' : 'Mark Done'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Col: Selected Day Deep-Dive Drawer */}
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                  Day {selectedDay.day} Exercise
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {selectedDay.category}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedDay.title}</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Recommended Grid Resolution: {selectedDay.gridSize}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-slate-800 block">Core Technique:</span>
                <p className="text-xs text-slate-600">{selectedDay.technique}</p>
              </div>

              <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/60 space-y-1">
                <span className="text-xs font-bold text-amber-900 block">Master Instructor Tip:</span>
                <p className="text-xs text-amber-800 italic">{selectedDay.tip}</p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => toggleDayCompletion(selectedDay.day)}
                  className={`w-full py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    completedDays.includes(selectedDay.day)
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completedDays.includes(selectedDay.day)
                      ? 'Mark as Incomplete'
                      : 'Mark Day Completed'}
                  </span>
                </button>

                <button
                  onClick={onBackToEditor}
                  className="w-full py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Open in Grid Editor
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold text-slate-900">Certificate of Mastery</h3>
              </div>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Download your official high-resolution, print-ready PDF certificate issued by TheGridMaker
              Academy to frame or share on social media.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name (As it should appear on the certificate)
              </label>
              <input
                type="text"
                value={artistNameInput}
                onChange={(e) => setArtistNameInput(e.target.value)}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowCertificateModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDownloadCertificate}
                className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download Official Certificate (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
