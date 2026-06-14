import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import Orb from '../components/Orb';
import { DNA_FIELDS } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function EditProfileScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const d = s.pDraft;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: palette.canvas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: palette.line }}>
        <TouchableOpacity onPress={a.cancelProfile}>
          <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.bodyMuted }}>Cancel</Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, letterSpacing: -0.2 }}>Edit profile</Text>
        <TouchableOpacity onPress={a.saveProfile}>
          <Text style={{ fontFamily: fonts.uiExtra, fontSize: 15, color: palette.caputMortuum }}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingTop: 22, paddingBottom: 40, gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 12 }}>
          <View style={{ width: 88, height: 88 }}>
            <Orb size={88} />
            <View style={{ position: 'absolute', bottom: -2, right: -2, width: 30, height: 30, borderRadius: 15, backgroundColor: palette.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: palette.canvas }}>
              <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                <Path d="M4 8.5A2 2 0 0 1 6 6.5h1.4l1-1.6A1 1 0 0 1 9.3 4.5h5.4a1 1 0 0 1 .9.5l1 1.6H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z" stroke={palette.canvas} strokeWidth={2} strokeLinejoin="round" />
                <Circle cx={12} cy={12.5} r={3} stroke={palette.canvas} strokeWidth={2} />
              </Svg>
            </View>
          </View>
          <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: palette.caputMortuum }}>Change photo</Text>
        </View>

        <Field label="NAME" value={d.name || ''} onChange={(v) => a.onP('name', v)} bold />
        <Field label="EMAIL" value={d.email || ''} onChange={(v) => a.onP('email', v)} keyboardType="email-address" />

        <View>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 2 }}>YOUTUBE HANDLE</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderRadius: 14, paddingHorizontal: 14, minHeight: 50, marginTop: 6 }}>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 14.5, color: '#9A8F7C' }}>youtube.com/@</Text>
            <TextInput
              value={d.handle || ''}
              onChangeText={(v) => a.onP('handle', v)}
              autoCapitalize="none"
              style={{ flex: 1, fontFamily: fonts.uiSemi, fontSize: 14.5, color: palette.ink, paddingVertical: 8, paddingHorizontal: 3 }}
            />
          </View>
        </View>

        <View>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 2 }}>BIO</Text>
          <TextInput
            value={d.bio || ''}
            onChangeText={(v) => a.onP('bio', v)}
            multiline
            style={{
              marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 14,
              paddingHorizontal: 15, paddingVertical: 13, fontSize: 14.5, lineHeight: 21, fontFamily: fonts.ui, color: palette.body,
              minHeight: 110, textAlignVertical: 'top',
            }}
          />
        </View>

        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1, color: palette.faint, marginTop: 8, marginHorizontal: 2 }}>CREATOR DNA</Text>
        {DNA_FIELDS.map((f) => (
          <View key={f.key}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginLeft: 2 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: f.dot }} />
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4 }}>{f.label.toUpperCase()}</Text>
            </View>
            <TextInput
              value={s.dnaDraft[f.key] ?? ''}
              onChangeText={(v) => a.onPDna(f.key, v)}
              multiline
              style={{
                marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 14,
                paddingHorizontal: 15, paddingVertical: 13, fontSize: 14.5, lineHeight: 21, fontFamily: fonts.uiMed, color: palette.body,
                minHeight: 54, textAlignVertical: 'top',
              }}
            />
          </View>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label, value, onChange, bold, keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  bold?: boolean;
  keyboardType?: 'email-address';
}) {
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 2 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType === 'email-address' ? 'email-address' : 'default'}
        autoCapitalize={label === 'NAME' ? 'words' : 'none'}
        style={{
          marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 14,
          paddingHorizontal: 15, paddingVertical: 13, fontSize: 15, fontFamily: bold ? fonts.uiSemi : fonts.ui, color: palette.ink,
        }}
      />
    </View>
  );
}
