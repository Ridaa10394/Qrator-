import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Icon from '../components/Icon';
import { estDuration, formatTs, wordCount } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function TeleprompterScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const scripts = s.saved.map((id) => s.items[id]).filter(Boolean).filter((it) => it.kind === 'script');

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <TouchableOpacity onPress={a.backHome} style={{ width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M15 6l-6 6 6 6" size={18} color={palette.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 22, color: palette.ink, letterSpacing: -0.3 }}>Teleprompter</Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.muted }}>Pick a script to read on camera</Text>
        </View>
      </View>

      <View style={{ marginTop: 20, gap: 11 }}>
        {scripts.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 30, paddingHorizontal: 16, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderStyle: 'dashed', borderRadius: 18 }}>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 14.5, color: palette.bodyMuted }}>No scripts yet</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.faint, marginTop: 6, marginBottom: 16, textAlign: 'center' }}>Write one in the Script studio, then read it here.</Text>
            <TouchableOpacity onPress={() => a.openFeature('script')} style={{ backgroundColor: palette.ink, paddingVertical: 11, paddingHorizontal: 18, borderRadius: 13 }}>
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.canvas }}>Write a script</Text>
            </TouchableOpacity>
          </View>
        ) : (
          scripts.map((it) => {
            const wc = wordCount(it);
            return (
              <TouchableOpacity
                key={it.id}
                activeOpacity={0.85}
                onPress={() => a.promptFromScript(it.id)}
                style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 16, flexDirection: 'row', gap: 13, alignItems: 'center' }}
              >
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center' }}>
                  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M9 6l9 6-9 6V6Z" fill={palette.canvas} /></Svg>
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 15, color: palette.ink }}>{it.title}</Text>
                  <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.faint, marginTop: 3 }}>{wc} words · ~{formatTs(estDuration(it))} on camera</Text>
                </View>
                <Icon d="M9 6l6 6-6 6" size={18} color="#C3B89F" strokeWidth={2.2} />
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}
