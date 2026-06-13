import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';

/**
 * The bare gradient "Q" — Yeseva One, no background badge, the brand
 * palette (slate -> navy -> coffee -> maroon) painted through the letter.
 */
export default function QLogo({ size = 30 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="qgrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#617891" />
            <Stop offset="32%" stopColor="#25344F" />
            <Stop offset="68%" stopColor="#6F4D38" />
            <Stop offset="100%" stopColor="#632024" />
          </LinearGradient>
        </Defs>
        <SvgText
          x="50"
          y="50"
          fill="url(#qgrad)"
          fontSize="92"
          fontFamily="YesevaOne_400Regular"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          Q
        </SvgText>
      </Svg>
    </View>
  );
}
