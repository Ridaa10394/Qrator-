import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { ICON, kindMeta } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function LibraryScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const items = s.saved.map((id) => s.items[id]).filter(Boolean);
  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 30, color: palette.ink, letterSpacing: -0.4, marginBottom: 4 }}>Library</Text>
      <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted, marginBottom: 18 }}>Tap any item to edit it</Text>
      <View style={{ gap: 10 }}>
        {items.map((it) => {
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
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontFamily: fonts.uiExtra, fontSize: 10.5, letterSpacing: 0.5, color: km.kindColor, backgroundColor: km.kindBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' }}>
                    {km.label}
                  </Text>
                </View>
                <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.ink, marginTop: 6 }}>{it.title}</Text>
                <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: palette.faint, marginTop: 3 }}>{it.meta}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon d="M5 18.5 4 20l1.5-1L17 7.5 16.5 7 5 18.5ZM15 5.5l3 3" size={14} color={palette.caputMortuum} />
                <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.caputMortuum }}>Edit</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}
