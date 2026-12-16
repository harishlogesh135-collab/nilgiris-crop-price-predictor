import React, { useState } from 'react';
import { BrandMark } from './BrandMark';

interface AuthLayoutProps {
  children: React.ReactNode;
  heroImageSrc?: string;
}

const DEFAULT_HERO_IMAGE = '/src/assets/images/nilgiris_tea_plantation_hero_1797350869388.jpg';

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  heroImageSrc = DEFAULT_HERO_IMAGE,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-[#0b2418] text-[#13221a]">
      {/* Full-Screen Nilgiris Misty Tea Plantation Background */}
      {!imgError && (
        <img
          src={heroImageSrc}
          alt="Lush green terraced tea plantations and misty mountains in The Nilgiris, Tamil Nadu"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="fixed inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
      )}

      {/* Subtle Dark Green Overlay for Crisp Contrast */}
      <div
        className="fixed inset-0 bg-gradient-to-b from-[#0b2418]/70 via-[#0d2b1c]/55 to-[#0b2418]/80 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Brand Bar over Landscape */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-3">
          <BrandMark variant="light" size="md" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            Nilgiris Crop Price Predictor
          </span>
        </div>
        <p className="text-xs sm:text-sm font-medium text-[#dcfce7]/90">
          The Nilgiris District · Tamil Nadu · Western Ghats
        </p>
      </header>

      {/* Centered Welcome / Auth Form Surface */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full px-5 pb-6 pt-3 text-center">
        <p className="text-xs sm:text-sm text-white/90 font-medium drop-shadow-xs">
          Designed for the Agricultural Community of The Nilgiris, Tamil Nadu.
        </p>
      </footer>
    </div>
  );
};
