import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { SelKey } from '../state/useQrator';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

const GROUPS: { key: SelKey; label: string; options: string[] }[] = [
  { key: 'tone', label: 'Your tone', options: ['Warm & friendly', 'Energetic', 'Calm & focused', 'Funny', 'Bold & opinionated', 'Educational', 'Inspiring', 'No-nonsense'] },
  { key: 'niche', label: 'Your niche', options: ['Tech', 'Education', 'Gaming', 'Lifestyle', 'Finance', 'Fitness', 'Food', 'Beauty', 'Travel', 'Business', 'DIY & making', 'Music'] },
  { key: 'audience', label: 'Target audience', options: ['Students', 'Beginners', 'Professionals', 'Hobbyists', 'Entrepreneurs', 'Parents', 'Gen Z', 'Creatives'] },
];

export default function StarterScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const valid = !!(s.sel.tone.length && s.sel.niche.length && s.sel.audience.length);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 24, paddingBottom: 40 }}>
      <TouchableOpacity onPress={a.backToConnect} style={{ width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon d="M15 6l-6 6 6 6" size={18} color={palette.ink} strokeWidth={2.2} />
      </TouchableOpacity>

      <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 32, color: palette.ink, letterSpacing: -0.6, marginTop: 18 }}>
        Build your <Text style={{ fontFamily: fonts.displayItalic, color: palette.caputMortuum }}>starter DNA</Text>
      </Text>
      <Text style={{ fontFamily: fonts.ui, fontSize: 14.5, lineHeight: 21, color: palette.slateGray, marginTop: 9 }}>
        No channel yet? Tell Qrator about you — pick 1–3 in each.
      </Text>

      <View style={{ marginTop: 22, gap: 22 }}>
        {GROUPS.map((g) => {
          const selArr = s.sel[g.key] || [];
          return (
            <View key={g.key}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginHorizontal: 2, marginBottom: 11 }}>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, letterSpacing: -0.2 }}>{g.label}</Text>
                <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: selArr.length ? palette.caputMortuum : palette.faint }}>{selArr.length}/3</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
                {g.options.map((o) => {
                  const on = selArr.includes(o);
                  return (
                    <TouchableOpacity
                      key={o}
                      activeOpacity={0.8}
                      onPress={() => a.toggleSel(g.key, o)}
                      style={{
                        borderWidth: 1,
                        borderColor: on ? palette.caputMortuum : palette.lineInput,
                        backgroundColor: on ? palette.caputMortuum : palette.surface,
                        paddingVertical: 10,
                        paddingHorizontal: 15,
                        borderRadius: 13,
                      }}
                    >
                      <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13.5, color: on ? palette.canvas : '#46443E' }}>{o}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>

      <TouchableOpacity
        activeOpacity={valid ? 0.85 : 1}
        onPress={a.submitStarter}
        style={{ marginTop: 28, borderRadius: 16, paddingVertical: 16, alignItems: 'center', backgroundColor: valid ? palette.caputMortuum : '#C9B7A4' }}
      >
        <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>Build my DNA</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
