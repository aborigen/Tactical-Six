
import React from 'react';
import { PieceIconProps } from '../types';

/**
 * Geometric Rook: A solid, architectural tower with clear battlements.
 */
export const GeometricRook: React.FC<PieceIconProps> = ({ fillColor, strokeColor }) => (
  <svg viewBox="0 0 45 45" className="w-full h-full overflow-visible">
    <path
      d="M13 32V14h3v-4h3v3h1v-3h3v3h1v-3h3v4h3v18H13z"
      fill={fillColor}
      stroke={strokeColor}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect x="11" y="32" width="23" height="4" rx="1" fill={fillColor} stroke={strokeColor} strokeWidth="2.5" />
    <path d="M10 39h25" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
