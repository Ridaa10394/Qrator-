import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Orb from '../components/Orb';
import { traits } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function ProfileScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <Orb size={104} />
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 25, color: palette.ink, letterSpacing: -0.3, marginTop: 14 }}>@alexbuilds</Text>
        <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.muted }}>
          {s.userType === 'new' ? 'Starter DNA' : '247 videos analyzed'} · last trained 2d ago
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          <TouchableOpacity onPress={a.toggleType} style={{ borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 13 }}>
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.ink }}>
              {s.userType === 'new' ? 'View as established' : 'View as new creator'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ backgroundColor: palette.ink, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 13 }}>
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.canvas }}>Retrain DNA</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1, color: palette.faint, marginTop: 22, marginHorizontal: 2, marginBottom: 11 }}>YOUR CREATOR DNA</Text>
      <View style={{ gap: 11 }}>
        {traits.map((t) => (
          <View key={t.label} style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, paddingVertical: 15, paddingHorizontal: 17 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.dot }} />
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 0.6, color: palette.faint }}>{t.label.toUpperCase()}</Text>
            </View>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.body, lineHeight: 20 }}>{t.value}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
