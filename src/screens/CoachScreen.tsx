import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { coachFeed } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function CoachScreen(_props: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 30, color: palette.ink, letterSpacing: -0.4 }}>Growth Coach</Text>
      <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted, marginTop: 5, marginBottom: 18 }}>Personalized nudges from your channel data</Text>

      <LinearGradient colors={['#25344F', '#34465F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 20, overflow: 'hidden' }}>
        <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: 'rgba(242,235,223,0.85)' }}>This week's biggest lever</Text>
        <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 27, color: palette.canvas, letterSpacing: -0.3, marginTop: 7, marginBottom: 16 }}>
          Tutorials outperform reviews by 30%
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 18, height: 62 }}>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 34, height: 56, borderRadius: 8, backgroundColor: palette.tan }} />
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 11, color: 'rgba(242,235,223,0.85)' }}>Tutorials</Text>
          </View>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <View style={{ width: 34, height: 39, borderRadius: 8, backgroundColor: 'rgba(213,184,147,0.4)' }} />
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 11, color: 'rgba(242,235,223,0.85)' }}>Reviews</Text>
          </View>
          <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: 'rgba(242,235,223,0.85)', maxWidth: 130, textAlign: 'right', lineHeight: 18, marginLeft: 'auto', marginBottom: 4 }}>
            Lean into how-to formats this month.
          </Text>
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 11, marginTop: 13 }}>
        <Stat label="BEST TIME" value="6–8 PM" note="2.1× first-hour views" />
        <Stat label="HOOK LENGTH" value="< 8 sec" note="+22% retention" />
      </View>

      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 19, color: palette.ink, marginTop: 24, marginHorizontal: 2, marginBottom: 12, letterSpacing: -0.2 }}>Nudges</Text>
      <View style={{ gap: 10 }}>
        {coachFeed.map((n) => (
          <View key={n.title} style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 14, flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: n.iconBg, alignItems: 'center', justifyContent: 'center' }}>
              <Icon d={n.icon} size={19} color={n.iconColor} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ flex: 1, fontFamily: fonts.uiBold, fontSize: 14, color: palette.ink, lineHeight: 18 }}>{n.title}</Text>
                <Text style={{ fontFamily: fonts.uiSemi, fontSize: 11.5, color: '#C3B89F' }}>{n.time}</Text>
              </View>
              <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.muted, marginTop: 4, lineHeight: 18 }}>{n.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 15 }}>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, color: palette.faint, letterSpacing: 0.5 }}>{label}</Text>
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 23, color: palette.ink, marginTop: 6, marginBottom: 2, letterSpacing: -0.3 }}>{value}</Text>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.coffee }}>{note}</Text>
    </View>
  );
}
