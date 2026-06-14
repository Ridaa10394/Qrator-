import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandMark from '../components/BrandMark';
import Icon from '../components/Icon';
import { EYE, EYE_OFF } from '../components/icons';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function LoginScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top + 28, paddingHorizontal: 28, paddingBottom: 30 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <BrandMark size={32} badge={16} badgeRadius={5} border={1.5} />
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 24, color: palette.ink, letterSpacing: -0.3 }}>Qrator</Text>
      </View>

      <View style={{ marginTop: 30 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 40, color: palette.ink, letterSpacing: -0.8 }}>
          Create with{'\n'}your <Text style={{ fontFamily: fonts.displayItalic, color: palette.caputMortuum }}>voice</Text>.
        </Text>
        <Text style={{ fontFamily: fonts.ui, fontSize: 15.5, lineHeight: 22, color: palette.slateGray, marginTop: 14, maxWidth: 300 }}>
          Sign in to build your Creator DNA and turn a spoken idea into ideas, scripts, SEO and a teleprompter-ready read.
        </Text>
      </View>

      <View style={{ marginTop: 30, gap: 12 }}>
        <Field label="EMAIL" value={s.email} onChange={a.onEmail} placeholder="you@channel.com" keyboardType="email-address" />
        <Field label="PASSWORD" value={s.password} onChange={a.onPassword} placeholder="••••••••" secure />
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={a.doLogin}
          disabled={s.authLoading}
          style={{ marginTop: 4, borderRadius: 16, backgroundColor: palette.ink, paddingVertical: 16, alignItems: 'center', opacity: s.authLoading ? 0.7 : 1 }}
        >
          <Text style={{ color: palette.canvas, fontFamily: fonts.uiBold, fontSize: 16 }}>{s.authLoading ? 'Signing in…' : 'Sign in'}</Text>
        </TouchableOpacity>
        {s.authError ? (
          <Text style={{ color: palette.caputMortuum, fontFamily: fonts.uiSemi, fontSize: 13, marginLeft: 3 }}>{s.authError}</Text>
        ) : null}
      </View>

      <Text style={{ textAlign: 'center', fontFamily: fonts.ui, fontSize: 13, color: palette.faint, marginTop: 'auto' }}>
        New to Qrator?{' '}
        <Text onPress={a.goSignup} style={{ color: palette.caputMortuum, fontFamily: fonts.uiBold }}>Create account</Text>
      </Text>
    </View>
  );
}

function Field({
  label, value, onChange, placeholder, secure, keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  secure?: boolean;
  keyboardType?: 'email-address' | 'default';
}) {
  const [hidden, setHidden] = useState(true);
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: '#8A8475', letterSpacing: 0.4, marginLeft: 3 }}>{label}</Text>
      {secure ? (
        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 15, paddingRight: 6 }}>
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
          autoCapitalize="none"
          style={{
            marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface,
            borderRadius: 15, paddingHorizontal: 16, paddingVertical: 15, fontSize: 15, fontFamily: fonts.ui, color: palette.ink,
          }}
        />
      )}
    </View>
  );
}
