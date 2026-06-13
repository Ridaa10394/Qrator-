import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import BrandMark from '../components/BrandMark';
import { fonts, palette } from '../theme';

/**
 * Splash / launch screen — the brand mark (Orb + YouTube badge), "Qrator",
 * the tagline, and three pulsing dots. Shown while fonts load and as the
 * opening splash (auto-advances to login from App).
 */
export default function LoadingScreen({ fontsReady = true }: { fontsReady?: boolean }) {
  return (
    <LinearGradient
      colors={['#F4EEE2', '#E7DECF', '#D8CEBB']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
    >
      <Float>
        <BrandMark size={132} badge={42} badgeRadius={13} border={3} badgeBottom={2} badgeRight={0} />
      </Float>
      <Text style={{ fontFamily: fontsReady ? fonts.displaySemi : undefined, fontSize: 40, color: palette.ink, letterSpacing: -0.6, marginTop: 30 }}>
        Qrator
      </Text>
      <Text style={{ fontFamily: fontsReady ? fonts.uiMed : undefined, fontSize: 13.5, color: palette.muted, marginTop: 6, letterSpacing: 0.3 }}>
        Your AI creator twin
      </Text>
      <Dots />
    </LinearGradient>
  );
}

function Float({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 2250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 2250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  return <Animated.View style={{ transform: [{ translateY }] }}>{children}</Animated.View>;
}

function Dots() {
  return (
    <View style={{ flexDirection: 'row', gap: 7, marginTop: 36 }}>
      {[0, 1, 2].map((i) => (
        <Dot key={i} delay={i * 200} />
      ))}
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const v = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 360, delay, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.4, duration: 840, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  const translateY = v.interpolate({ inputRange: [0.4, 1], outputRange: [0, -4] });
  return (
    <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.accentLabel, opacity: v, transform: [{ translateY }] }} />
  );
}
