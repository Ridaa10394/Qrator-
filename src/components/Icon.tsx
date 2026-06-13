import React from 'react';
import Svg, { Path } from 'react-native-svg';

/**
 * Renders a single 24x24 SVG path. Most app icons are stroked outlines
 * (matching the prototype); pass `fill` for the few solid glyphs.
 */
export default function Icon({
  d,
  size = 22,
  color = '#25344F',
  strokeWidth = 2,
  fill = 'none',
}: {
  d: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}) {
  const stroke = fill === 'none' ? color : 'none';
  const fillColor = fill === 'none' ? 'none' : fill === 'currentColor' ? color : fill;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={fillColor}
      />
    </Svg>
  );
}
