
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric Pawn: A classic circular head on a clean, tapered body.
 */
export const GeometricPawn: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path
      d="M22.5 12c-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5 4.5-2 4.5-4.5-2-4.5-4.5-4.5z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
    />
    <path
      d="M22.5 21c-4 0-6 4-6 11h12c0-7-2-11-6-11z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect x="13" y="32" width="19" height="3" rx="1" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" />
    <path d="M11 38h23" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
