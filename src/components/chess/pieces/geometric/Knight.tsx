
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric Knight: A stylized horse silhouette built from sharp, precise angles.
 */
export const GeometricKnight: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path
      d="M14 32c0-10 2-18 10-20 6-1 8 4 6 10l5 3-4 5-2 10h-15z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="25" cy="18" r="1.5" fill={strokeColor} />
    <path d="M12 32h21" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M11 38h23" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
