
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric Bishop: A pointed mitre with a modern tactical slit.
 */
export const GeometricBishop: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path
      d="M22.5 8c-4 0-7 5-7 11s3 10 7 13 7-7 7-13-3-11-7-11z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="22.5" cy="8" r="2" fill={fillColor} stroke={strokeColor} strokeWidth="1.5" />
    <path d="M18 18l9 4" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
    <rect x="13" y="32" width="19" height="3" rx="1" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" />
    <path d="M11 38h23" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
