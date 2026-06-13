import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop, G } from 'react-native-svg';

/**
 * Creator DNA Orb — the signature element reused across the app.
 * Warm tan -> coffee -> navy sphere with a specular highlight,
 * a soft outer glow, a slowly rotating signature ring, and a breathing pulse.
 */
export default function Orb({ size = 120 }: { size?: number }) {
  const spin = useRef(new Animated.Value(0)).current;
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true }),
    );
    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 2500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 2500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    spinLoop.start();
    breathLoop.start();
    return () => {
      spinLoop.stop();
      breathLoop.stop();
    };
  }, [spin, breath]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  return (
    <View style={{ width: size, height: size }}>
      {/* soft outer glow */}
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.85] }),
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="glow" cx="38%" cy="32%" r="65%">
              <Stop offset="0%" stopColor="#E9D9C0" />
              <Stop offset="36%" stopColor="#C49A6C" />
              <Stop offset="66%" stopColor="#6F4D38" />
              <Stop offset="100%" stopColor="#25344F" />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="48" fill="url(#glow)" />
        </Svg>
      </Animated.View>

      {/* rotating signature ring */}
      <Animated.View style={{ position: 'absolute', width: size, height: size, transform: [{ rotate }], opacity: 0.85 }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="ring" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#D5B893" />
              <Stop offset="100%" stopColor="#632024" />
            </RadialGradient>
          </Defs>
          <G>
            <Circle
              cx="50"
              cy="50"
              r="46"
              stroke="url(#ring)"
              strokeWidth="3"
              fill="none"
              strokeDasharray="150 140"
              strokeLinecap="round"
            />
          </G>
        </Svg>
      </Animated.View>

      {/* sphere + highlight, breathing */}
      <Animated.View style={{ position: 'absolute', width: size, height: size, transform: [{ scale }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="sphere" cx="35%" cy="28%" r="75%">
              <Stop offset="0%" stopColor="#F0E2CC" />
              <Stop offset="30%" stopColor="#D5B893" />
              <Stop offset="56%" stopColor="#9A6A4B" />
              <Stop offset="80%" stopColor="#4A3A45" />
              <Stop offset="100%" stopColor="#25344F" />
            </RadialGradient>
            <RadialGradient id="spec" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="rgba(255,250,242,0.92)" />
              <Stop offset="70%" stopColor="rgba(255,250,242,0)" />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="39" fill="url(#sphere)" />
          <Circle cx="36" cy="30" r="11" fill="url(#spec)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
