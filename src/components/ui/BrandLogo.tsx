import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showCompany?: boolean;
  inverted?: boolean;
  className?: string;
}

/**
 * Clean typographic brand mark for EXAMORA AI (JoLight Technologies).
 * Designed as a replaceable component when official graphic assets are provided.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showCompany = false,
  inverted = false,
  className = '',
}) => {
  const iconBox =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-9 h-9 rounded-lg';
  const wordmarkClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`${iconBox} shrink-0 flex items-center justify-center ${
          inverted
            ? 'bg-white/15 text-white border border-white/20'
            : 'bg-[#35216B] text-white'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 7.5L12 4L20 7.5L12 11L4 7.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 11.75V16.25C6.5 17.6 8.95 19 12 19C15.05 19 17.5 17.6 17.5 16.25V11.75"
            stroke="#27B9D6"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div
          className={`${wordmarkClass} font-bold tracking-tight whitespace-nowrap leading-none ${
            inverted ? 'text-white' : 'text-[#17152A]'
          }`}
        >
          EXAMORA <span className={inverted ? 'text-[#27B9D6]' : 'text-[#7655D9]'}>AI</span>
        </div>
        {showCompany && (
          <div
            className={`text-[11px] font-medium mt-1 whitespace-nowrap ${
              inverted ? 'text-white/75' : 'text-[#77758A]'
            }`}
          >
            JoLight Technologies
          </div>
        )}
      </div>
    </div>
  );
};
