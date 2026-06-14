import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import BrandMark from '../components/BrandMark';
import Icon from '../components/Icon';
import { ICON, featMeta, featOrder, kindMeta } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function HomeScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const tabKind = ({ ideas: 'idea', scripts: 'script', seo: 'seo' } as const)[s.homeTab];
  const savedItems = s.saved.map((id) => s.items[id]).filter(Boolean);
  const homeItems = savedItems.filter((it) => it.kind === tabKind);

  const tab = (key: 'ideas' | 'scripts' | 'seo', label: string) => {
    const active = s.homeTab === key;
    return (
      <TouchableOpacity
        key={key}
        onPress={() => a.setHomeTab(key)}
        style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', backgroundColor: active ? palette.surface : 'transparent' }}
      >
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: active ? palette.ink : palette.muted }}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      {/* header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <BrandMark size={42} badge={20} badgeRadius={7} border={2} badgeBottom={-3} badgeRight={-4} />
          <View>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: palette.muted }}>Good evening</Text>
            <Text style={{ fontFamily: fonts.displaySemi, fontSize: 21, color: palette.ink, letterSpacing: -0.2 }}>{(s.profile.name || 'there').split(' ')[0]}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 13 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette.coffee }} />
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, color: '#46443E' }}>3-week streak</Text>
        </View>
      </View>

      {/* hero */}
      <TouchableOpacity activeOpacity={0.9} onPress={a.openPicker} style={{ marginTop: 20 }}>
        <LinearGradient
          colors={['#25344F', '#2C3D58', '#3A4D69']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 22, overflow: 'hidden' }}
        >
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, letterSpacing: 1.5, color: 'rgba(242,235,223,0.75)' }}>TONIGHT'S SESSION</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 32, color: palette.canvas, letterSpacing: -0.5, marginTop: 9, maxWidth: 250 }}>
            What will you <Text style={{ fontFamily: fonts.displayItalic, color: palette.tan }}>make</Text> tonight?
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20 }}>
            <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(242,235,223,0.16)', alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                <Rect x={9} y={2.5} width={6} height={12} rx={3} fill={palette.canvas} />
                <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5" stroke={palette.canvas} strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </View>
            <Text style={{ fontFamily: fonts.uiMed, fontSize: 13.5, color: 'rgba(242,235,223,0.9)', lineHeight: 18 }}>
              Speak an idea or pick a tool —{'\n'}everything tuned to your DNA.
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* studio grid */}
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 19, color: palette.ink, marginTop: 24, marginHorizontal: 2, marginBottom: 12, letterSpacing: -0.2 }}>Your studio</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 11 }}>
        {featOrder.map((f) => {
          const m = featMeta[f];
          return (
            <TouchableOpacity
              key={f}
              activeOpacity={0.85}
              onPress={() => a.openFeature(f)}
              style={{ width: '48.5%', borderWidth: 1, borderColor: palette.line, borderRadius: 20, backgroundColor: palette.surface, padding: 16 }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: m.iconBg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon d={m.icon} size={21} color={m.iconColor} />
              </View>
              <Text style={{ fontFamily: fonts.displaySemi, fontSize: 17, color: palette.ink, marginTop: 13, marginBottom: 2, letterSpacing: -0.2 }}>{m.name}</Text>
              <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: palette.muted, lineHeight: 16 }}>{m.sub}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* trends nudge */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => a.goTab('trends')}
        style={{ marginTop: 14, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 20, padding: 15, flexDirection: 'row', gap: 13, alignItems: 'center' }}
      >
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: '#E7DFCF', alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M4 18l5-5 3 3 7-8M15 8h5v5" size={20} color={palette.coffee} strokeWidth={2.2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 14.5, color: palette.ink, lineHeight: 19 }}>See what's trending in your niche</Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.muted, marginTop: 2 }}>Live ideas from real YouTube & Google search</Text>
        </View>
        <Icon d="M9 6l6 6-6 6" size={18} color="#C3B89F" strokeWidth={2.2} />
      </TouchableOpacity>

      {/* saved work */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, marginHorizontal: 2, marginBottom: 12 }}>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 19, color: palette.ink, letterSpacing: -0.2 }}>Saved work</Text>
        <Text onPress={() => a.goTab('library')} style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: palette.caputMortuum }}>See all</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, backgroundColor: '#E6DDCC', borderRadius: 14, padding: 4, marginBottom: 13 }}>
        {tab('ideas', 'Ideas')}
        {tab('scripts', 'Scripts')}
        {tab('seo', 'SEO')}
      </View>

      <View style={{ gap: 10 }}>
        {homeItems.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 26, paddingHorizontal: 14, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderStyle: 'dashed', borderRadius: 18 }}>
            <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted }}>Nothing saved here yet.</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.faintest, marginTop: 5 }}>Generate something and tap Save.</Text>
          </View>
        ) : (
          homeItems.map((it) => {
            const km = kindMeta(it.kind);
            return (
              <TouchableOpacity
                key={it.id}
                activeOpacity={0.85}
                onPress={() => a.openEditor(it.id, 'library')}
                style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 13, flexDirection: 'row', gap: 12, alignItems: 'center' }}
              >
                <LinearGradient colors={km.color as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICON[it.kind]} size={21} color={palette.canvas} />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.ink }}>{it.title}</Text>
                  <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: palette.faint, marginTop: 4 }}>{it.meta}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Icon d="M5 18.5 4 20l1.5-1L17 7.5 16.5 7 5 18.5ZM15 5.5l3 3" size={14} color={palette.caputMortuum} />
                  <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.caputMortuum }}>Edit</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}
