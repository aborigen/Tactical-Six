
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric Queen: A majestic pointed crown with radial symmetry.
 */
export const GeometricQueen: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path
      d="M22.5 9l-4 7-6-2 3 9-5 3 8 7h8l8-7-5-3 3-9-6 2-4-7z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="22.5" cy="18" r="2.5" fill={strokeColor} />
    <rect x="12" y="32" width="21" height="4" rx="1" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" />
    <path d="M10 39h25" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
