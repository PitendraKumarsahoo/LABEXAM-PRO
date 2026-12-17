import React from 'react';
import { Check, Lock } from 'lucide-react';

export type MilestoneBadgeId = 1 | 3 | 7 | 14 | 30 | 60;

interface BadgePalette {
  primary: string;
  secondary: string;
  accent: string;
  ring: string;
}

const BADGE_PALETTES: Record<MilestoneBadgeId, BadgePalette> = {
  1: {
    primary: '#087F8C',
    secondary: '#065A64',
    accent: '#7CE4EE',
    ring: '#087F8C',
  },
  3: {
    primary: '#16845D',
    secondary: '#0E5B40',
    accent: '#6EE0B8',
    ring: '#16845D',
  },
  7: {
    primary: '#4169D8',
    secondary: '#1D3E78',
    accent: '#E5A83B',
    ring: '#4169D8',
  },
  14: {
    primary: '#5E46B8',
    secondary: '#362678',
    accent: '#7CE4EE',
    ring: '#5E46B8',
  },
  30: {
    primary: '#142B49',
    secondary: '#0B1930',
    accent: '#E5A83B',
    ring: '#E5A83B',
  },
  60: {
    primary: '#B8740D',
    secondary: '#7C4B06',
    accent: '#FCE39D',
    ring: '#E5A83B',
  },
};

interface StreakMilestoneBadgeProps {
  days: number;
  unlocked: boolean;
  claimed: boolean;
  progressPct?: number;
  size?: 'sm' | 'lg';
}

export const StreakMilestoneBadge: React.FC<StreakMilestoneBadgeProps> = ({
  days,
  unlocked,
  claimed,
  progressPct = 0,
  size = 'sm',
}) => {
  const paletteKey = ([1, 3, 7, 14, 30, 60].includes(days) ? days : 7) as MilestoneBadgeId;
  const palette = BADGE_PALETTES[paletteKey];
  const isLarge = size === 'lg';
  const dim = isLarge ? 76 : 54;
  const ringR = isLarge ? 35 : 24;
  const ringCirc = 2 * Math.PI * ringR;
  const clampedPct = Math.max(0, Math.min(100, progressPct));
  const ringOffset = ringCirc * (1 - clampedPct / 100);

  const gradId = `lab-badge-grad-${paletteKey}-${size}`;

  const renderEmblem = () => {
    const strokeColor = unlocked ? palette.accent : '#96A5B8';
    const fillDetail = unlocked ? '#FFFFFF' : '#CBD5E1';

    switch (paletteKey) {
      case 1:
        // First Shift Starter: Pipette Dropper
        return (
          <g stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M29 17l6 6-11 11-5 1 1-5 9-13z" fill={unlocked ? 'rgba(255,255,255,0.16)' : 'none'} />
            <path d="M31 15l6 6" stroke={fillDetail} />
            <path d="M18 39c0-2 2.2-4 2.2-4s2.2 2 2.2 4a2.2 2.2 0 1 1-4.4 0z" fill={strokeColor} stroke="none" />
          </g>
        );
      case 3:
        // Lab Apprentice: Twin Vacutainer Test Tubes
        return (
          <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <rect x="17" y="16" width="6.5" height="20" rx="3.2" fill={unlocked ? 'rgba(255,255,255,0.15)' : 'none'} />
            <rect x="28.5" y="19" width="6.5" height="17" rx="3.2" fill={unlocked ? 'rgba(255,255,255,0.15)' : 'none'} />
            <line x1="15.5" y1="16" x2="25" y2="16" stroke={fillDetail} />
            <line x1="27" y1="19" x2="36.5" y2="19" stroke={fillDetail} />
            <line x1="18.5" y1="27" x2="22" y2="27" stroke={fillDetail} />
            <line x1="30" y1="28.5" x2="33.5" y2="28.5" stroke={fillDetail} />
          </g>
        );
      case 7:
        // Microscope Master: Precision Clinical Microscope Crest
        return (
          <g stroke={fillDetail} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M23 15l5 2-3.5 9.5-5-2L23 15z" fill={unlocked ? palette.accent : 'none'} stroke={strokeColor} />
            <path d="M26 22a8.5 8.5 0 0 1 5.5 13.5" />
            <line x1="17" y1="31" x2="27" y2="31" stroke={strokeColor} />
            <line x1="16" y1="36.5" x2="35" y2="36.5" />
            <circle cx="29" cy="24.5" r="2" fill={strokeColor} stroke="none" />
          </g>
        );
      case 14:
        // Pathology Senior: Diagnostic Slide & Cell Cluster
        return (
          <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="26" cy="26" r="10.5" fill={unlocked ? 'rgba(255,255,255,0.12)' : 'none'} />
            <circle cx="23" cy="24" r="3" fill={fillDetail} stroke="none" />
            <circle cx="29.5" cy="28" r="2.4" fill={strokeColor} stroke="none" />
            <circle cx="28.5" cy="21.5" r="1.6" fill={fillDetail} stroke="none" />
            <path d="M19 30c2-1.2 4.5-1.2 6.5 0" stroke={fillDetail} />
          </g>
        );
      case 30:
        // Lab Legend: Crowned Laboratory Shield
        return (
          <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path
              d="M17.5 22l2.5-5.5 6 3.5 6-3.5 2.5 5.5z"
              fill={unlocked ? palette.accent : 'none'}
            />
            <path
              d="M18.5 24.5h15v6.5c0 4.5-3.5 7.5-7.5 9-4-1.5-7.5-4.5-7.5-9v-6.5z"
              fill={unlocked ? 'rgba(255,255,255,0.16)' : 'none'}
              stroke={fillDetail}
            />
            <path d="M23.5 31l1.8 1.8 3.5-3.8" stroke={strokeColor} strokeWidth="2.2" />
          </g>
        );
      case 60:
      default:
        // Chief Technologist: Laurel Star Medal
        return (
          <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polygon
              points="26,15 28.9,21.2 35.6,22 30.6,26.6 31.9,33.3 26,30 20.1,33.3 21.4,26.6 16.4,22 23.1,21.2"
              fill={unlocked ? '#FCE39D' : 'none'}
              stroke={fillDetail}
            />
            <path d="M16 34.5c2.5 2.5 5.8 3.5 10 3.5s7.5-1 10-3.5" stroke={strokeColor} />
          </g>
        );
    }
  };

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: dim, height: dim }}
      aria-hidden="true"
    >
      {/* Progress ring for locked badges / subtle metallic halo for unlocked */}
      <svg
        width={dim}
        height={dim}
        viewBox={`0 0 ${dim} ${dim}`}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={ringR}
          fill="none"
          stroke={unlocked ? 'rgba(229,168,59,0.28)' : '#E2E8F0'}
          strokeWidth={isLarge ? 3.5 : 2.5}
        />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={ringR}
          fill="none"
          stroke={unlocked ? palette.ring : '#94A3B8'}
          strokeWidth={isLarge ? 3.5 : 2.5}
          strokeLinecap="round"
          strokeDasharray={ringCirc}
          strokeDashoffset={unlocked ? 0 : ringOffset}
        />
      </svg>

      {/* Main Medallion Crest */}
      <svg
        width={isLarge ? 62 : 44}
        height={isLarge ? 62 : 44}
        viewBox="0 0 52 52"
        className="relative z-10 drop-shadow-xs"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={unlocked ? palette.primary : '#EDF2F7'} />
            <stop offset="100%" stopColor={unlocked ? palette.secondary : '#DDE5EF'} />
          </linearGradient>
        </defs>
        <polygon
          points="26,3 45,13 45,39 26,49 7,39 7,13"
          fill={`url(#${gradId})`}
          stroke={unlocked ? palette.accent : '#C6D2E0'}
          strokeWidth="2.2"
        />
        {renderEmblem()}
      </svg>

      {/* Corner status pip (Claimed checkmark or Locked icon) */}
      {unlocked && claimed && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 z-20 rounded-full bg-[#16845D] text-white border-2 border-white flex items-center justify-center ${
            isLarge ? 'w-6 h-6' : 'w-5 h-5'
          }`}
        >
          <Check className={isLarge ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
        </span>
      )}
      {!unlocked && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 z-20 rounded-full bg-white text-[#64748B] border border-[#CBD5E1] flex items-center justify-center ${
            isLarge ? 'w-6 h-6' : 'w-5 h-5'
          }`}
        >
          <Lock className={isLarge ? 'w-3 h-3' : 'w-2.5 h-2.5'} />
        </span>
      )}
    </div>
  );
};
