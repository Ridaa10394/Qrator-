import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Orb from '../components/Orb';
import { dnaToWelcomeFacts } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function WelcomeScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={[palette.canvas, palette.canvasAlt]} style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 34, paddingHorizontal: 30, paddingBottom: 24 }}
      >
        <View>
          <Orb size={64} />
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, letterSpacing: 2.5, color: palette.accentLabel, marginTop: 30 }}>STUDIO READY</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 42, lineHeight: 42, color: palette.ink, letterSpacing: -1, marginTop: 10 }}>
            Welcome,{'\n'}
            <Text style={{ fontFamily: fonts.displayItalic, color: palette.caputMortuum }}>{(s.profile.name || 'there').split(' ')[0]}</Text>.
          </Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 16, lineHeight: 24, color: palette.bodyMuted, marginTop: 18, maxWidth: 300 }}>
            Your Creator DNA is set. Everything Qrator writes from here carries your voice — never generic AI.
          </Text>

          <View style={{ marginTop: 26, borderTopWidth: 1, borderTopColor: '#DAD0BD' }}>
            {dnaToWelcomeFacts(s.dna).map((f) => (
              <View
                key={f.label}
                style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 2, borderBottomWidth: 1, borderBottomColor: '#DAD0BD' }}
              >
                <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, letterSpacing: 0.8, color: palette.accentLabel }}>{f.label.toUpperCase()}</Text>
                <Text style={{ fontFamily: fonts.display, fontSize: 17, color: palette.ink, textAlign: 'right', maxWidth: '62%' }}>{f.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 30, paddingTop: 12, paddingBottom: insets.bottom + 22 }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={a.enterApp}
          style={{ borderRadius: 18, backgroundColor: palette.ink, paddingVertical: 17, alignItems: 'center' }}
        >
          <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>Enter the studio</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}
