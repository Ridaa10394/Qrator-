import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Orb from '../components/Orb';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function EditProfileScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const d = s.pDraft;
  const d2 = s.dnaDraft;
  const target = s.editTarget;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: palette.canvas }} behavior="padding" keyboardVerticalOffset={0}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: palette.line }}>
        <TouchableOpacity onPress={a.cancelProfile}>
          <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.bodyMuted }}>Cancel</Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, letterSpacing: -0.2 }}>{target === 'dna' ? 'Edit Creator DNA' : 'Edit profile'}</Text>
        <TouchableOpacity onPress={a.saveProfile}>
          <Text style={{ fontFamily: fonts.uiExtra, fontSize: 15, color: palette.caputMortuum }}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingTop: 22, paddingBottom: 40, gap: 16 }}>
        {target === 'profile' && (
        <>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 88, height: 88 }}>
            <Orb size={88} />
          </View>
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
        </>
        )}

        {target === 'dna' && (
        <>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1, color: palette.faint, marginHorizontal: 2 }}>CREATOR DNA</Text>
        <DnaField label="TONE" value={d2.tone} onChange={(v) => a.onPDna('tone', v)} />
        <DnaField label="SIGNATURE PHRASES · separate with ·" value={d2.phrases} onChange={(v) => a.onPDna('phrases', v)} />
        <DnaField label="BEST FORMATS · separate with ·" value={d2.formats} onChange={(v) => a.onPDna('formats', v)} />
        <DnaField label="AUDIENCE" value={d2.audience} onChange={(v) => a.onPDna('audience', v)} />
        <DnaField label="UPLOAD RHYTHM" value={d2.rhythm} onChange={(v) => a.onPDna('rhythm', v)} />
        </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function DnaField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 2 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        style={{
          marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 14,
          paddingHorizontal: 15, paddingVertical: 13, fontSize: 14.5, lineHeight: 21, fontFamily: fonts.uiMed, color: palette.body,
          minHeight: 54, textAlignVertical: 'top',
        }}
      />
    </View>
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
