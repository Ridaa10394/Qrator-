import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { ICON, featMeta, featOrder, importAllowed, kindMeta } from '../data';
import { ScreenProps } from '../screens/props';
import { fonts, palette } from '../theme';
import Icon from './Icon';
import Orb from './Orb';

const Backdrop = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
  <Pressable onPress={onClose} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(26,36,54,0.5)', justifyContent: 'flex-end', zIndex: 70 }}>
    <Pressable onPress={() => {}} style={{ backgroundColor: palette.canvas, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingTop: 12, paddingHorizontal: 18, paddingBottom: 30 }}>
      <View style={{ width: 42, height: 5, borderRadius: 3, backgroundColor: '#D8CDB8', alignSelf: 'center', marginBottom: 16 }} />
      {children}
    </Pressable>
  </Pressable>
);

export function PickerSheet({ s, a }: ScreenProps) {
  if (!s.showPicker) return null;
  return (
    <Backdrop onClose={a.closePicker}>
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 21, color: palette.ink, marginHorizontal: 2, marginBottom: 14, letterSpacing: -0.3 }}>What are we making?</Text>
      <View style={{ gap: 10 }}>
        {featOrder.map((f) => {
          const m = featMeta[f];
          return (
            <TouchableOpacity key={f} activeOpacity={0.85} onPress={() => a.openFeature(f)} style={row}>
              <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: m.iconBg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon d={m.icon} size={22} color={m.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: 17, color: palette.ink }}>{m.name}</Text>
                <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.muted, marginTop: 1 }}>{m.sub}</Text>
              </View>
              <Icon d="M9 6l6 6-6 6" size={18} color="#C3B89F" strokeWidth={2.2} />
            </TouchableOpacity>
          );
        })}
      </View>
    </Backdrop>
  );
}

export function AttachSheet({ s, a }: ScreenProps) {
  if (!s.showAttach) return null;
  const allowed = importAllowed[s.feature] || [];
  const importItems = s.saved.map((id) => s.items[id]).filter(Boolean).filter((it) => allowed.includes(it.kind));
  return (
    <Backdrop onClose={a.closeAttach}>
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 20, color: palette.ink, marginHorizontal: 2, marginBottom: 14, letterSpacing: -0.3 }}>Add to chat</Text>
      <View style={{ gap: 10 }}>
        <TouchableOpacity activeOpacity={0.85} onPress={a.openCamera} style={row}>
          <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: '#EDE4D3', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path d="M4 8.5A2 2 0 0 1 6 6.5h1.4l1-1.6A1 1 0 0 1 9.3 4.5h5.4a1 1 0 0 1 .9.5l1 1.6H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z" stroke={palette.coffee} strokeWidth={2} strokeLinejoin="round" />
              <Circle cx={12} cy={12.5} r={3.2} stroke={palette.coffee} strokeWidth={2} />
            </Svg>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 15.5, color: palette.ink }}>Take a photo</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.muted, marginTop: 1 }}>Use your camera as reference</Text>
          </View>
        </TouchableOpacity>

        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 0.6, color: palette.faint, marginTop: 8, marginHorizontal: 2, marginBottom: 2 }}>IMPORT FROM LIBRARY</Text>
        {importItems.length === 0 ? (
          <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.faint, textAlign: 'center', paddingVertical: 10 }}>Nothing in your library to import yet.</Text>
        ) : (
          importItems.map((it) => {
            const km = kindMeta(it.kind);
            return (
              <TouchableOpacity key={it.id} activeOpacity={0.85} onPress={() => a.pickImport(it.id)} style={[row, { paddingVertical: 12 }]}>
                <LinearGradient colors={km.color as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICON[it.kind]} size={18} color={palette.canvas} />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.uiExtra, fontSize: 10, letterSpacing: 0.5, color: km.kindColor }}>{km.label}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: palette.ink }}>{it.title}</Text>
                </View>
                <Icon d="M12 5v14M5 12h14" size={17} color={palette.caputMortuum} strokeWidth={2.2} />
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </Backdrop>
  );
}

export function VoiceOverlay({ s, a }: ScreenProps) {
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!s.showVoice) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0, duration: 450, easing: Easing.step0, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 450, easing: Easing.step0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [s.showVoice, blink]);

  if (!s.showVoice) return null;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(26,36,54,0.65)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, zIndex: 75 }}>
      <View style={{ width: 230, height: 230, alignItems: 'center', justifyContent: 'center' }}>
        <PulseRing delay={0} />
        <PulseRing delay={900} />
        <PulseRing delay={1800} />
        <View style={{ width: 140, height: 140 }}><Orb size={140} /></View>
      </View>
      <View style={{ minHeight: 70, marginTop: 28, alignItems: 'center' }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 24, color: palette.canvas, textAlign: 'center', lineHeight: 31, letterSpacing: -0.2, maxWidth: 300 }}>
          {s.voiceText}
          <Animated.Text style={{ opacity: blink, color: palette.tan }}>|</Animated.Text>
        </Text>
      </View>
      <WaveBars />
      <TouchableOpacity onPress={a.stopVoice} style={{ marginTop: 30, width: 64, height: 64, borderRadius: 32, backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center' }}>
        <Icon d="M5 12h14M13 6l6 6-6 6" size={22} color={palette.canvas} strokeWidth={2.4} />
      </TouchableOpacity>
      <Text style={{ fontFamily: fonts.uiSemi, fontSize: 12.5, color: 'rgba(242,235,223,0.7)', marginTop: 14 }}>Tap to send · transcribing on-device</Text>
    </View>
  );
}

function PulseRing({ delay }: { delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, delay, easing: Easing.out(Easing.ease), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1.4] });
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  return (
    <Animated.View
      style={{
        position: 'absolute', width: 138, height: 138, borderRadius: 69, borderWidth: 2,
        borderColor: 'rgba(213,184,147,0.45)', transform: [{ scale }], opacity,
      }}
    />
  );
}

function WaveBars() {
  const bars = [0, 0.15, 0.3, 0.45, 0.6];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 30, marginTop: 6 }}>
      {bars.map((d, i) => <Bar key={i} delay={d * 1000} />)}
    </View>
  );
}

function Bar({ delay }: { delay: number }) {
  const v = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 500, delay, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.3, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  return <Animated.View style={{ width: 5, height: 30, borderRadius: 3, backgroundColor: palette.tan, transform: [{ scaleY: v }] }} />;
}

export function CameraOverlay({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  if (!s.showCamera) return null;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.bezel, zIndex: 78 }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={a.closeCamera} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M6 6l12 12M18 6L6 18" size={16} color={palette.canvas} strokeWidth={2.4} />
        </TouchableOpacity>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.canvas }}>Camera</Text>
        <View style={{ width: 38 }} />
      </View>
      <View style={{ flex: 1, marginHorizontal: 18, marginVertical: 8, borderRadius: 26, overflow: 'hidden' }}>
        <LinearGradient colors={['#3A4A60', '#1A2436']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <LinearGradient colors={['#D5B893', '#9A6A4B']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center', opacity: 0.92 }}>
            <Svg width={86} height={86} viewBox="0 0 24 24" fill="none">
              <Circle cx={12} cy={9} r={4} fill="rgba(255,250,242,0.92)" />
              <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="rgba(255,250,242,0.92)" />
            </Svg>
          </LinearGradient>
          <Text style={{ position: 'absolute', bottom: 18, fontFamily: fonts.uiSemi, fontSize: 13, color: 'rgba(242,235,223,0.75)' }}>Frame your reference shot</Text>
        </LinearGradient>
      </View>
      <View style={{ paddingTop: 18, paddingBottom: insets.bottom + 20, alignItems: 'center' }}>
        <TouchableOpacity onPress={a.capturePhoto} style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 5, borderColor: 'rgba(242,235,223,0.35)', backgroundColor: palette.canvas }} />
      </View>
    </View>
  );
}

export function Toast({ s }: ScreenProps) {
  const insets = useSafeAreaInsets();
  if (!s.showToast) return null;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 100 + insets.bottom, alignItems: 'center', zIndex: 80 }}>
      <View style={{ backgroundColor: palette.ink, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 11, paddingHorizontal: 18, borderRadius: 14 }}>
        <Icon d="M5 12.5l4.5 4.5L19 7.5" size={16} color={palette.tan} strokeWidth={2.6} />
        <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13.5, color: palette.canvas }}>{s.toastText}</Text>
      </View>
    </View>
  );
}

const row = {
  borderWidth: 1, borderColor: palette.line, borderRadius: 18, backgroundColor: palette.surface,
  padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13,
} as const;
