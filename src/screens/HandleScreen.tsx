import React from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import Icon from '../components/Icon';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function HandleScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const filled = !!(s.handle || '').trim();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingHorizontal: 28, paddingBottom: 30 }}>
        <TouchableOpacity onPress={a.backToConnect} style={{ width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M15 6l-6 6 6 6" size={18} color={palette.ink} strokeWidth={2.2} />
        </TouchableOpacity>

        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: 54, height: 54, borderRadius: 16, backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
              <Rect x={2} y={5} width={20} height={14} rx={4} fill={palette.canvas} />
              <Path d="M10 9l5 3-5 3V9Z" fill={palette.caputMortuum} />
            </Svg>
          </View>
          <Text style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 34, color: palette.ink, letterSpacing: -0.6, marginTop: 22 }}>
            What's your <Text style={{ fontFamily: fonts.displayItalic }}>channel</Text>?
          </Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, color: palette.slateGray, marginTop: 12, maxWidth: 300 }}>
            Enter your YouTube handle so Qrator can pull your videos and learn your voice.
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderRadius: 16, paddingHorizontal: 14, minHeight: 56, marginTop: 26 }}>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15.5, color: '#9A8F7C' }}>youtube.com/@</Text>
            <TextInput
              value={s.handle}
              onChangeText={a.onHandle}
              onSubmitEditing={a.submitHandle}
              placeholder="yourchannel"
              placeholderTextColor="#B6AC97"
              autoCapitalize="none"
              style={{ flex: 1, fontFamily: fonts.uiSemi, fontSize: 15.5, color: palette.ink, paddingVertical: 8, paddingHorizontal: 3 }}
            />
          </View>
          <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.faint, marginTop: 12, marginHorizontal: 2, lineHeight: 18 }}>
            Read-only access · we never post on your behalf.
          </Text>
          {s.analyzeError ? (
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: palette.caputMortuum, marginTop: 12, marginHorizontal: 2 }}>{s.analyzeError}</Text>
          ) : null}
        </View>

        <TouchableOpacity
          activeOpacity={filled ? 0.85 : 1}
          onPress={a.submitHandle}
          style={{ borderRadius: 16, paddingVertical: 16, alignItems: 'center', backgroundColor: filled ? palette.caputMortuum : '#C9B7A4' }}
        >
          <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>Connect channel</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
