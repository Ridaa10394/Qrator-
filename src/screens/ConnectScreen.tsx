import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import Icon from '../components/Icon';
import Orb from '../components/Orb';
import { connectPerks } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function ConnectScreen({ a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top + 28, paddingHorizontal: 28, paddingBottom: 30 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }}>
          <Orb size={130} />
          <View
            style={{
              position: 'absolute', bottom: -4, right: 6, width: 46, height: 46, borderRadius: 14,
              backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center',
              borderWidth: 3, borderColor: palette.canvas,
            }}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M10 9.2l5 2.8-5 2.8V9.2Z" fill="#fff" />
            </Svg>
          </View>
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 34, color: palette.ink, letterSpacing: -0.5, marginTop: 26, textAlign: 'center' }}>
          Connect your <Text style={{ fontFamily: fonts.displayItalic }}>channel</Text>
        </Text>
        <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, color: palette.slateGray, marginTop: 12, maxWidth: 290, textAlign: 'center' }}>
          Qrator reads your past videos to learn your tone, formats and audience — your Creator DNA.
        </Text>
        <View style={{ gap: 10, marginTop: 22, width: '100%', maxWidth: 300 }}>
          {connectPerks.map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#E7DFCF', alignItems: 'center', justifyContent: 'center' }}>
                <Icon d="M5 12.5l4.5 4.5L19 7.5" size={13} color={palette.coffee} strokeWidth={2.8} />
              </View>
              <Text style={{ fontFamily: fonts.uiMed, fontSize: 14, color: '#46443E' }}>{p}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 11 }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => a.connect('established')}
          style={{ borderRadius: 16, backgroundColor: palette.caputMortuum, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Rect x={2} y={5} width={20} height={14} rx={4} fill={palette.canvas} />
            <Path d="M10 9l5 3-5 3V9Z" fill={palette.caputMortuum} />
          </Svg>
          <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>Connect YouTube</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => a.connect('new')}
          style={{ borderWidth: 1, borderColor: palette.lineInput, borderRadius: 16, backgroundColor: palette.surface, paddingVertical: 16, alignItems: 'center' }}
        >
          <Text style={{ color: palette.ink, fontFamily: fonts.uiBold, fontSize: 15 }}>I'm just starting — skip for now</Text>
        </TouchableOpacity>
        <Text style={{ textAlign: 'center', fontFamily: fonts.uiSemi, fontSize: 11.5, color: palette.faint, marginTop: 6, letterSpacing: 0.2 }}>
          READ-ONLY · PRIVATE · REVOKE ANYTIME
        </Text>
      </View>
    </View>
  );
}
