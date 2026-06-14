import React, { useEffect, useRef } from 'react';
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import Icon from '../components/Icon';
import { scriptSegmentsView } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

const READER = palette.bezel;

export default function PrompterScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const it = s.promptId ? s.items[s.promptId] : null;
  const segs = it ? scriptSegmentsView(it) : [];

  const scrollRef = useRef<ScrollView>(null);
  const offset = useRef(0);
  const contentH = useRef(0);
  const viewH = useRef(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (tick.current) {
      clearInterval(tick.current);
      tick.current = null;
    }
  };

  // reset to top whenever a new script opens
  useEffect(() => {
    offset.current = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [s.promptId]);

  // run / pause the auto-scroll loop
  useEffect(() => {
    stop();
    if (!s.promptPlaying) return;
    // if we're parked at the very end, restart from the top
    if (viewH.current && offset.current + viewH.current >= contentH.current - 2) {
      offset.current = 0;
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
    tick.current = setInterval(() => {
      offset.current += s.promptSpeed;
      scrollRef.current?.scrollTo({ y: offset.current, animated: false });
      if (viewH.current && offset.current + viewH.current >= contentH.current - 1) {
        stop();
        a.setPlaying(false);
      }
    }, 30);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.promptPlaying, s.promptSpeed]);

  useEffect(() => () => stop(), []);

  const restart = () => {
    offset.current = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    a.setPlaying(true);
  };

  const padV = Dimensions.get('window').height * 0.46;

  return (
    <View style={{ flex: 1, backgroundColor: READER }}>
      {/* top bar */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 18, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={a.exitPrompter} style={ctrlBtn}>
          <Icon d="M6 6l12 12M18 6L6 18" size={16} color={palette.canvas} strokeWidth={2.4} />
        </TouchableOpacity>
        <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 13, color: 'rgba(242,235,223,0.85)', maxWidth: '60%' }}>{it?.title || 'Script'}</Text>
        <TouchableOpacity onPress={a.toggleMirror} style={[ctrlBtn, { backgroundColor: s.promptMirror ? palette.caputMortuum : 'rgba(242,235,223,0.14)' }]}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Path d="M12 4v16M7 8l-4 4 4 4M17 8l4 4-4 4" stroke={palette.canvas} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
      </View>

      {/* reading area */}
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {/* reading line marker */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '46%', zIndex: 3 }}>
          <LinearGradient colors={['rgba(213,184,147,0)', 'rgba(213,184,147,0.7)', 'rgba(213,184,147,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 2 }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: '46%', marginTop: -9, zIndex: 3 }}>
          <Svg width={14} height={18} viewBox="0 0 14 18"><Path d="M0 0l12 9-12 9V0Z" fill={palette.tan} /></Svg>
        </View>
        {/* fades */}
        <LinearGradient pointerEvents="none" colors={[READER, 'rgba(26,36,54,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 90, zIndex: 2 }} />
        <LinearGradient pointerEvents="none" colors={['rgba(26,36,54,0)', READER]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, zIndex: 2 }} />

        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
          onLayout={(e) => { viewH.current = e.nativeEvent.layout.height; }}
          onContentSizeChange={(_w, h) => { contentH.current = h; }}
          contentContainerStyle={{ paddingTop: padV, paddingBottom: padV * 1.3, paddingLeft: 36, paddingRight: 28 }}
          style={{ transform: [{ scaleX: s.promptMirror ? -1 : 1 }] }}
        >
          {segs.map((sg, i) => (
            <View key={i} style={{ marginBottom: 34 }}>
              <Text style={{ fontFamily: fonts.uiBold, fontSize: Math.max(12, s.promptFont * 0.34), letterSpacing: 1.2, color: palette.tan, marginBottom: 9 }}>
                {sg.ts} · {sg.label.toUpperCase()}
              </Text>
              <Text style={{ fontFamily: fonts.display, fontSize: s.promptFont, lineHeight: s.promptFont * 1.45, color: palette.canvas, letterSpacing: -0.2 }}>{sg.say}</Text>
              {!!sg.direction && (
                <Text style={{ fontFamily: fonts.uiMed, fontSize: Math.max(13, s.promptFont * 0.42), lineHeight: Math.max(13, s.promptFont * 0.42) * 1.35, color: 'rgba(213,184,147,0.7)', marginTop: 11 }}>🎬 {sg.direction}</Text>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* controls */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 16, backgroundColor: 'rgba(20,28,42,0.6)' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity onPress={a.fontDown} style={ctrlSm}><Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 14 }}>A−</Text></TouchableOpacity>
            <TouchableOpacity onPress={a.fontUp} style={ctrlSm}><Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 18 }}>A+</Text></TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity onPress={a.speedDown} style={ctrlTiny}><Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 20 }}>−</Text></TouchableOpacity>
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.tan, minWidth: 58, textAlign: 'center' }}>Speed {s.promptSpeed}</Text>
            <TouchableOpacity onPress={a.speedUp} style={ctrlTiny}><Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 18 }}>+</Text></TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={restart} style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="M4 12a8 8 0 1 0 2.5-5.8M5 4v3.5h3.5" stroke={palette.canvas} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </TouchableOpacity>
          <TouchableOpacity onPress={a.togglePlay} style={{ flex: 1, height: 52, borderRadius: 16, backgroundColor: palette.caputMortuum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
            {s.promptPlaying ? (
              <Svg width={18} height={18} viewBox="0 0 24 24" fill={palette.canvas}><Path d="M6 5h4v14H6zM14 5h4v14h-4z" /></Svg>
            ) : (
              <Svg width={18} height={18} viewBox="0 0 24 24" fill={palette.canvas}><Path d="M7 5l12 7-12 7V5Z" /></Svg>
            )}
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 15, color: palette.canvas }}>{s.promptPlaying ? 'Pause' : 'Play'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const ctrlBtn = { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' } as const;
const ctrlSm = { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' } as const;
const ctrlTiny = { width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' } as const;
