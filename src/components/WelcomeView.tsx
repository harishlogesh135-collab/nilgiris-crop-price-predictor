import React from 'react';
import { ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface WelcomeViewProps {
  onNavigateLogin: () => void;
  onNavigateSignUp: () => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  onNavigateLogin,
  onNavigateSignUp,
}) => {
  return (
    <div className="bg-white/95 backdrop-blur-md border border-white/40 rounded-2xl p-6 sm:p-8 shadow-xl">
      <div className="flex items-center gap-3.5 mb-5">
        <BrandMark variant="dark" size="lg" />
        <div>
          <p className="text-xs font-medium text-[#246642]">
            Grower Portal · The Nilgiris
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#123724] leading-tight [text-wrap:balance]">
            Nilgiris Crop Price Predictor
          </h1>
        </div>
      </div>

      <p className="text-base sm:text-lg font-medium text-[#1b4d33] leading-relaxed mb-7">
        &ldquo;Empowering Farmers with Smart Price Predictions.&rdquo;
      </p>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onNavigateLogin}
          className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#14532d] hover:bg-[#123724] active:scale-[0.99] text-white font-semibold text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532d]"
        >
          <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Login</span>
          <ArrowRight className="w-4 h-4 shrink-0 ml-0.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onNavigateSignUp}
          className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#f3f1e8] hover:bg-[#e5e2d5] active:scale-[0.99] text-[#123724] border border-[#2d7d50]/35 font-semibold text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#246642]"
        >
          <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Create Account</span>
        </button>
      </div>

      <p className="mt-6 pt-5 border-t border-[#ece9dd] text-xs text-[#52685b] text-center leading-relaxed">
        Secure farmer access exclusively configured for growers across The Nilgiris district.
      </p>
    </div>
  );
};
