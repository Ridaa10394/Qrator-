import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Orb from './Orb';
import { palette } from '../theme';

/**
 * The Qrator brand mark: the Creator DNA Orb with a small YouTube play badge.
 * Replaces the old gradient "Q" on the splash, login, and home header.
 */
export default function BrandMark({
  size,
  badge,
  badgeRadius,
  border = 2,
  badgeBottom = -border,
  badgeRight = -border,
}: {
  size: number;
  badge: number;
  badgeRadius?: number;
  border?: number;
  badgeBottom?: number;
  badgeRight?: number;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Orb size={size} />
      <View
        style={{
          position: 'absolute',
          bottom: badgeBottom,
          right: badgeRight,
          width: badge,
          height: badge,
          borderRadius: badgeRadius ?? Math.round(badge * 0.32),
          backgroundColor: palette.caputMortuum,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: border,
          borderColor: palette.canvas,
        }}
      >
        <Svg width={badge * 0.5} height={badge * 0.5} viewBox="0 0 24 24">
          <Path d="M10 9.2l5 2.8-5 2.8V9.2Z" fill={palette.canvas} />
        </Svg>
      </View>
    </View>
  );
}
