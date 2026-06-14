import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { EYE, EYE_OFF } from '../components/icons';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function SignupScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const valid = !!(s.suName.trim() && s.suEmail.trim() && s.suPass.length >= 1 && s.suPass === s.suConfirm);
  const mismatch = s.suConfirm.length > 0 && s.suPass !== s.suConfirm;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 28, paddingBottom: 40 }}>
        <TouchableOpacity onPress={a.backToLogin} style={{ width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M15 6l-6 6 6 6" size={18} color={palette.ink} strokeWidth={2.2} />
        </TouchableOpacity>

        <Text style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 34, color: palette.ink, letterSpacing: -0.7, marginTop: 20 }}>
          Create your <Text style={{ fontFamily: fonts.displayItalic, color: palette.caputMortuum }}>account</Text>
        </Text>
        <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, color: palette.slateGray, marginTop: 10 }}>
          Join Qrator and build your Creator DNA.
        </Text>

        <View style={{ marginTop: 22, gap: 12 }}>
          <Field label="NAME" value={s.suName} onChange={(v) => a.onSu('suName', v)} placeholder="Alex Rivera" />
          <Field label="EMAIL" value={s.suEmail} onChange={(v) => a.onSu('suEmail', v)} placeholder="you@channel.com" keyboardType="email-address" />
          <Field label="PASSWORD" value={s.suPass} onChange={(v) => a.onSu('suPass', v)} placeholder="At least 8 characters" secure />
          <Field label="CONFIRM PASSWORD" value={s.suConfirm} onChange={(v) => a.onSu('suConfirm', v)} placeholder="Re-enter password" secure borderColor={mismatch ? '#C98A8C' : palette.lineInput} />
          {mismatch && <Text style={{ fontFamily: fonts.uiSemi, fontSize: 12.5, color: palette.caputMortuum, marginTop: -4, marginLeft: 2 }}>Passwords don't match.</Text>}
          <TouchableOpacity
            activeOpacity={valid ? 0.85 : 1}
            onPress={a.submitSignup}
            disabled={s.authLoading}
            style={{ marginTop: 6, borderRadius: 16, paddingVertical: 16, alignItems: 'center', backgroundColor: valid ? palette.ink : '#B9C0CA', opacity: s.authLoading ? 0.7 : 1 }}
          >
            <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>{s.authLoading ? 'Creating…' : 'Create account'}</Text>
          </TouchableOpacity>
          {s.authError ? (
            <Text style={{ color: palette.caputMortuum, fontFamily: fonts.uiSemi, fontSize: 12.5, marginTop: 2, marginLeft: 2 }}>{s.authError}</Text>
          ) : null}
        </View>

        <Text style={{ textAlign: 'center', fontFamily: fonts.ui, fontSize: 13, color: palette.faint, marginTop: 20 }}>
          Already have an account?{' '}
          <Text onPress={a.backToLogin} style={{ color: palette.caputMortuum, fontFamily: fonts.uiBold }}>Sign in</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label, value, onChange, placeholder, secure, keyboardType, borderColor,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  secure?: boolean;
  keyboardType?: 'email-address';
  borderColor?: string;
}) {
  const [hidden, setHidden] = useState(true);
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 3 }}>{label}</Text>
      {secure ? (
        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: borderColor || palette.lineInput, backgroundColor: palette.surface, borderRadius: 15, paddingRight: 6 }}>
          <TextInput
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor="#B6AC97"
            secureTextEntry={hidden}
            autoCapitalize="none"
            style={{ flex: 1, paddingLeft: 16, paddingVertical: 15, fontSize: 15, fontFamily: fonts.ui, color: palette.ink }}
          />
          <TouchableOpacity onPress={() => setHidden((h) => !h)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ padding: 10 }}>
            <Icon d={hidden ? EYE : EYE_OFF} size={20} color={palette.muted} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>
      ) : (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor="#B6AC97"
          keyboardType={keyboardType === 'email-address' ? 'email-address' : 'default'}
          autoCapitalize={label === 'NAME' ? 'words' : 'none'}
          style={{
            marginTop: 6, borderWidth: 1, borderColor: borderColor || palette.lineInput, backgroundColor: palette.surface,
            borderRadius: 15, paddingHorizontal: 16, paddingVertical: 15, fontSize: 15, fontFamily: fonts.ui, color: palette.ink,
          }}
        />
      )}
    </View>
  );
}
