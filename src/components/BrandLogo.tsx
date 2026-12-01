import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 42 }) => (
  <img
    src="logo.png"
    alt="Blue Horizon Travel Logo"
    width={size}
    height={size}
    style={{ width: size, height: size }}
    className={`rounded-full bg-white object-cover ring-1 ring-[#D4A853]/50 shadow-md ${className}`}
  />
);
