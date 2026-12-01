import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bhGold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F2D28B" />
        <stop offset="50%" stopColor="#D4A853" />
        <stop offset="100%" stopColor="#9E7426" />
      </linearGradient>
      <linearGradient id="bhHorizon" x1="12" y1="40" x2="52" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2A7B76" />
        <stop offset="100%" stopColor="#58B7AC" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="#0B241B" stroke="url(#bhGold)" strokeWidth="1.4" strokeOpacity="0.7" />
    <circle cx="32" cy="32" r="22" stroke="url(#bhGold)" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.45" />
    {/* Tea bud sprout at zenith */}
    <path d="M32 13C35 18 35 23 32 27.5C29 23 29 18 32 13Z" fill="url(#bhGold)" />
    <path d="M26 20C29.5 21 31.5 24 31.5 27.5C27.5 26.8 25.8 24 26 20Z" fill="#77B99D" fillOpacity="0.85" />
    <path d="M38 20C34.5 21 32.5 24 32.5 27.5C36.5 26.8 38.2 24 38 20Z" fill="#77B99D" fillOpacity="0.85" />
    {/* Mountain & terraced tea horizon */}
    <path
      d="M11 38.5C18.5 31.5 25 29.5 32 34.5C39 39.5 45.5 32.5 53 26.5"
      stroke="url(#bhGold)"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Nui Coc & Ba Be water ripple */}
    <path
      d="M13 45.5C21 40.5 29.5 40.5 36.5 44.5C43 48 48 45 51.5 41.5"
      stroke="url(#bhHorizon)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
