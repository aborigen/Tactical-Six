
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric King: A tall, commanding presence with a prominent Staunton cross.
 */
export const GeometricKing: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path d="M22.5 4v6M19.5 7h6" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
    <path
      d="M13 32c0-11 4-17 9.5-17s9.5 6 9.5 17H13z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect x="12" y="32" width="21" height="4" rx="1" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" />
    <path d="M10 39h25" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
