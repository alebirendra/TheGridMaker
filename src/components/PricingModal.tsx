import React, { useState } from 'react';
import { X, Check, Sparkles, ShieldCheck, GraduationCap } from 'lucide-react';
import { UserSubscription, SubscriptionPlan } from '../types';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onUpgrade: (plan: SubscriptionPlan) => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onUpgrade,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isStudentDiscountActive, setIsStudentDiscountActive] = useState<boolean>(false);
  const [schoolEmail, setSchoolEmail] = useState<string>('');
  const [studentVerified, setStudentVerified] = useState<boolean>(false);
  const [studentError, setStudentError] = useState<string>('');
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCheckout = (plan: SubscriptionPlan) => {
    setIsCheckingOut(true);
    setTimeout(() => {
      onUpgrade(plan);
      setIsCheckingOut(false);
      onClose();
    }, 700);
  };

  const handleVerifyStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = schoolEmail.trim().toLowerCase();
    if (
      normalized.includes('@') &&
      (normalized.endsWith('.edu') ||
        normalized.includes('.edu.') ||
        normalized.includes('school') ||
        normalized.includes('.ac.'))
    ) {
      setStudentVerified(true);
      setIsStudentDiscountActive(true);
      setStudentError('');
    } else {
      setStudentError('Enter a valid school email (.edu, .ac.uk, or school domain).');
    }
  };

  const monthlyPrice = isStudentDiscountActive ? '$1.99' : '$3.99';
  const yearlyPrice = isStudentDiscountActive ? '$14.50' : '$29';
  const yearlyPerMonth = isStudentDiscountActive ? '$1.21' : '$2.42';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Unlock TheGridMaker Pro</h2>
            <p className="text-xs text-slate-500">
              High-res exports, poster splitting, paint-by-number, worksheets, and 30-day challenge.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Billing Switcher (Monthly vs Yearly) */}
          <div className="flex items-center justify-center">
            <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Yearly Billing</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  Save 39%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Free Tier */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">Free Tier</h3>
                <p className="text-xs text-slate-500 mb-4">
                  For casual hobbyists & quick grid drawings.
                </p>
                <div className="text-2xl font-extrabold text-slate-900 mb-4">
                  $0 <span className="text-xs font-normal text-slate-500">/ forever</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Core Grid Overlay (Rows & Cols)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>A1 Cell Labels & Color Picker</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Crop, 90° Rotate & Straighten</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Instagram Splitter (up to 3×3)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>1600px Max Download Resolution</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Days 1–7 Drawing Challenge</span>
                  </li>
                </ul>
              </div>

              <button
                disabled
                className="w-full py-2 text-xs font-medium text-slate-500 bg-slate-100 rounded-lg cursor-default"
              >
                Current Baseline Plan
              </button>
            </div>

            {/* 2. Pro Subscription (Featured) */}
            <div className="p-5 rounded-xl border-2 border-slate-900 bg-slate-900 text-white flex flex-col justify-between relative shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 font-bold text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full shadow">
                Most Popular • 14-Day Free Trial
              </div>

              <div>
                <h3 className="text-base font-bold text-white mb-1 flex items-center gap-1.5">
                  <span>Pro Subscription</span>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </h3>
                <p className="text-xs text-slate-300 mb-4">
                  For dedicated artists, illustrators & teachers.
                </p>

                <div className="text-3xl font-extrabold text-white mb-1">
                  {billingCycle === 'yearly' ? yearlyPerMonth : monthlyPrice}
                  <span className="text-xs font-normal text-slate-400"> / month</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-4">
                  {billingCycle === 'yearly'
                    ? `Billed as ${yearlyPrice}/year (Includes 14-day free trial)`
                    : 'Billed monthly, cancel anytime'}
                </p>

                <ul className="space-y-2 text-xs text-slate-200 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Full Native & 4000px Ultra HD Exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Multi-Sheet Poster Splitter (PDF)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Paint-by-Number Generator & Color Key</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Coloring Page Line Art Generator</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>100+ Curated Worksheets & Custom Maker</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Full 30-Day Drawing Challenge & Certificate</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>1, 2 & 3-Point Perspective Grids (Procreate)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Mural Scaling Real-World Calculator</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() =>
                  handleCheckout(
                    isStudentDiscountActive
                      ? billingCycle === 'yearly'
                        ? 'student_yearly'
                        : 'student_monthly'
                      : billingCycle === 'yearly'
                      ? 'pro_yearly'
                      : 'pro_monthly'
                  )
                }
                disabled={isCheckingOut}
                className="w-full py-2.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isCheckingOut ? 'Activating Pro...' : 'Start 14-Day Free Trial (Stripe)'}
                </span>
              </button>
            </div>

            {/* 3. Pro Lifetime */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-1">Pro Lifetime</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Pay once, own all current & future Pro tools forever.
                </p>
                <div className="text-2xl font-extrabold text-slate-900 mb-4">
                  $39 <span className="text-xs font-normal text-slate-500">one-time payment</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>All Pro Tools Included Forever</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Zero Recurring Fees</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Priority Support & Future Pro Tools</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleCheckout('pro_lifetime')}
                disabled={isCheckingOut}
                className="w-full py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
              >
                Get Lifetime Access ($39)
              </button>
            </div>
          </div>

          {/* Student 50% Discount Verification Section */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <GraduationCap className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Are you a Student or Teacher?</h4>
                <p className="text-[11px] text-slate-500">
                  Get 50% off monthly or yearly plans ($1.99/mo or $14.50/yr) with your school email.
                </p>
                {studentError && (
                  <p className="text-[11px] text-red-600 font-medium mt-1" role="alert">
                    {studentError}
                  </p>
                )}
              </div>
            </div>

            {studentVerified ? (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-200 flex items-center gap-1.5 shrink-0">
                <Check className="w-4 h-4" /> 50% Student Discount Active!
              </span>
            ) : (
              <form onSubmit={handleVerifyStudent} className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="email"
                  placeholder="student@university.edu"
                  value={schoolEmail}
                  onChange={(e) => setSchoolEmail(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-slate-900 w-full sm:w-56"
                  required
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md whitespace-nowrap transition-colors shrink-0"
                >
                  Verify .EDU
                </button>
              </form>
            )}
          </div>

          {/* Privacy Guarantee Note */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Server Uploads: All image operations remain 100% on your local device.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
