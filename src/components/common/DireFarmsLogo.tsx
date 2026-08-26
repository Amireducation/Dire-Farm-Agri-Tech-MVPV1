import React from 'react';

export type LogoVariant = 'master' | 'heritage' | 'technology' | 'white' | 'dark';

interface DireFarmsLogoProps {
  variant?: LogoVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  withText?: boolean;
  showTagline?: boolean;
  className?: string;
}

export const DireFarmsLogo: React.FC<DireFarmsLogoProps> = ({
  variant = 'master',
  size = 'md',
  withText = false,
  showTagline = false,
  className = '',
}) => {
  // Resolve dimension in pixels
  const getDimension = () => {
    if (typeof size === 'number') return size;
    switch (size) {
      case 'xs':
        return 28;
      case 'sm':
        return 38;
      case 'md':
        return 48;
      case 'lg':
        return 64;
      case 'xl':
        return 88;
      default:
        return 48;
    }
  };

  const dim = getDimension();

  // Color schemas based on Dire Farms Brand Identity Guidelines 2026
  const getColors = () => {
    switch (variant) {
      case 'heritage':
        return {
          sunGradientFrom: '#F59E0B',
          sunGradientTo: '#D97706',
          bullColor: '#78350F',
          leafGradientFrom: '#D97706',
          leafGradientTo: '#92400E',
          circuitLine: '#FBBF24',
          circuitNode: '#FDE68A',
          hornAccent: '#F59E0B',
          textColor: '#78350F',
          taglineColor: '#B45309',
        };
      case 'technology':
        return {
          sunGradientFrom: '#10B981',
          sunGradientTo: '#047857',
          bullColor: '#064E3B',
          leafGradientFrom: '#059669',
          leafGradientTo: '#065F46',
          circuitLine: '#34D399',
          circuitNode: '#A7F3D0',
          hornAccent: '#10B981',
          textColor: '#064E3B',
          taglineColor: '#059669',
        };
      case 'white':
        return {
          sunGradientFrom: '#FFFFFF',
          sunGradientTo: '#F3F4F6',
          bullColor: '#1F2937',
          leafGradientFrom: '#10B981',
          leafGradientTo: '#059669',
          circuitLine: '#6EE7B7',
          circuitNode: '#FBBF24',
          hornAccent: '#F59E0B',
          textColor: '#FFFFFF',
          taglineColor: '#E5E7EB',
        };
      case 'dark':
        return {
          sunGradientFrom: '#F59E0B',
          sunGradientTo: '#D97706',
          bullColor: '#292524',
          leafGradientFrom: '#15803D',
          leafGradientTo: '#166534',
          circuitLine: '#10B981',
          circuitNode: '#FBBF24',
          hornAccent: '#F59E0B',
          textColor: '#FAFAF9',
          taglineColor: '#A8A29E',
        };
      case 'master':
      default:
        // Full color: Harvest Gold Sun + Earth Brown Bull + Digitan/Harvest Green Leaf & Circuit
        return {
          sunGradientFrom: '#FBBF24',
          sunGradientTo: '#D97706',
          bullColor: '#451A03',
          leafGradientFrom: '#16A34A',
          leafGradientTo: '#15803D',
          circuitLine: '#10B981',
          circuitNode: '#F59E0B',
          hornAccent: '#D97706',
          textColor: '#1C1917',
          taglineColor: '#78716C',
        };
    }
  };

  const colors = getColors();
  const idPrefix = `df-logo-${variant}-${Math.random().toString(36).substr(2, 4)}`;

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm select-none"
      >
        <defs>
          {/* Sun / Harvest Gold Gradient */}
          <linearGradient id={`${idPrefix}-sun`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.sunGradientFrom} />
            <stop offset="100%" stopColor={colors.sunGradientTo} />
          </linearGradient>

          {/* Leaf / Harvest Green Gradient */}
          <linearGradient id={`${idPrefix}-leaf`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colors.leafGradientFrom} />
            <stop offset="100%" stopColor={colors.leafGradientTo} />
          </linearGradient>

          {/* Glow / Tech filter */}
          <filter id={`${idPrefix}-glow`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#000000" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* 1. Golden Radiant Backdrop Circle (Sun/Harvest) */}
        <circle
          cx="50"
          cy="48"
          r="44"
          fill={`url(#${idPrefix}-sun)`}
        />

        {/* Inner subtle radiance ring */}
        <circle
          cx="50"
          cy="48"
          r="40"
          stroke="#FFFFFF"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          fill="none"
        />

        {/* 2. Stylized Bull Head & Horn Silhouette (Heritage) */}
        {/* Left Horn */}
        <path
          d="M32 30 C 26 22, 28 14, 34 10 C 35 15, 38 22, 42 26 Z"
          fill={colors.bullColor}
        />
        {/* Right Horn */}
        <path
          d="M52 24 C 60 14, 68 12, 74 15 C 69 22, 62 26, 58 31 Z"
          fill={colors.bullColor}
        />

        {/* Bull Head Profile / Forehead & Snout */}
        <path
          d="M36 28
             C 44 26, 56 28, 62 34
             C 66 38, 70 44, 76 48
             C 80 51, 82 55, 78 60
             C 74 65, 68 64, 62 61
             C 56 58, 52 56, 48 58
             C 44 60, 42 66, 40 72
             C 38 78, 30 76, 28 70
             C 26 62, 28 50, 30 42
             C 31 37, 33 32, 36 28 Z"
          fill={colors.bullColor}
          filter={`url(#${idPrefix}-glow)`}
        />

        {/* Bull Eye */}
        <ellipse cx="64" cy="43" rx="2.5" ry="3" fill="#FFFFFF" />
        <circle cx="64.5" cy="43" r="1.5" fill={colors.bullColor} />

        {/* Bull Nostril */}
        <circle cx="75" cy="56" r="1.8" fill="#FFFFFF" fillOpacity="0.8" />

        {/* 3. Tech Circuitry Nodes & Traces (Technology / Innovation) */}
        {/* Circuit Branch 1 (Forehead to horn) */}
        <path
          d="M44 34 L50 38 L54 36"
          stroke={colors.circuitLine}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="34" r="2" fill={colors.circuitNode} />
        <circle cx="54" cy="36" r="2.2" fill={colors.circuitNode} />

        {/* Circuit Branch 2 (Cheek to neck) */}
        <path
          d="M42 46 L48 48 L52 44 L58 48"
          stroke={colors.circuitLine}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="42" cy="46" r="2" fill={colors.circuitNode} />
        <circle cx="52" cy="44" r="1.8" fill={colors.circuitNode} />
        <circle cx="58" cy="48" r="2.2" fill={colors.circuitNode} />

        {/* Circuit Branch 3 (Vertical neck data pipeline) */}
        <path
          d="M36 48 L38 56 L46 58 L48 64"
          stroke={colors.circuitLine}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="36" cy="48" r="1.8" fill={colors.circuitNode} />
        <circle cx="46" cy="58" r="2" fill={colors.circuitNode} />
        <circle cx="48" cy="64" r="2.2" fill={colors.circuitNode} />

        {/* 4. Agricultural Curved Leaf & Earth Base (Sustainability & Growth) */}
        <path
          d="M12 58
             C 12 78, 28 92, 50 92
             C 68 92, 84 82, 88 66
             C 74 74, 56 75, 42 68
             C 30 62, 22 52, 18 42
             C 14 47, 12 52, 12 58 Z"
          fill={`url(#${idPrefix}-leaf)`}
        />

        {/* Leaf inner vein detail */}
        <path
          d="M18 64 C 32 78, 52 82, 74 76"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M36 72 C 42 78, 48 80, 56 82"
          stroke="#FFFFFF"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {/* Brand Typographic Lockup */}
      {withText && (
        <div className="flex flex-col select-none">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className="font-extrabold tracking-tight font-display text-lg sm:text-xl"
              style={{ color: colors.textColor }}
            >
              DIRE FARMS
            </span>
            <span
              className="font-bold tracking-wider text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30"
            >
              PLC
            </span>
          </div>
          {showTagline && (
            <span
              className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] uppercase mt-1 font-subheading"
              style={{ color: colors.taglineColor }}
            >
              HERITAGE • TECHNOLOGY • GROWTH
            </span>
          )}
        </div>
      )}
    </div>
  );
};
