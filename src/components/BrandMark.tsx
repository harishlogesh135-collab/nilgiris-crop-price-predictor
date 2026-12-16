import React from 'react';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'dark', size = 'md' }) => {
  const iconSize = size === 'lg' ? 'w-12 h-12' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const boxClasses =
    variant === 'light'
      ? 'bg-white/15 border border-white/25 text-white'
      : 'bg-[#123724] border border-[#1b4d33] text-[#faf9f4]';

  return (
    <div
      className={`${iconSize} rounded-xl flex items-center justify-center shrink-0 shadow-xs ${boxClasses}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6"
      >
        <path
          d="M16 27V14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M16 16C16 10.5 20.5 6 26.5 6C26.5 12 22 16 16 16Z"
          fill="#4ADE80"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M16 19C16 14 11.8 10 6 10C6 15.5 10.2 19 16 19Z"
          fill="#4ADE80"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 26.5C11 24.5 13.5 24 16 24C18.5 24 21 24.5 23.5 26.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
