import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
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

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: palette.lineInput }} />
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.faintest, letterSpacing: 0.5 }}>OR</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: palette.lineInput }} />
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={a.googleComingSoon}
        style={{
          borderWidth: 1, borderColor: palette.lineInput, borderRadius: 16, backgroundColor: palette.surface,
          paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11,
        }}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path fill="#4285F4" d="M22.5 12.2c0-.7-.06-1.4-.18-2.06H12v3.9h5.9a5 5 0 0 1-2.18 3.3v2.74h3.53c2.06-1.9 3.25-4.7 3.25-7.88Z" />
          <Path fill="#34A853" d="M12 23c2.94 0 5.4-.97 7.2-2.64l-3.53-2.74c-.98.66-2.23 1.05-3.67 1.05-2.82 0-5.2-1.9-6.06-4.46H2.3v2.8A11 11 0 0 0 12 23Z" />
          <Path fill="#FBBC05" d="M5.94 14.2a6.6 6.6 0 0 1 0-4.2V7.2H2.3a11 11 0 0 0 0 9.8l3.64-2.8Z" />
          <Path fill="#EA4335" d="M12 5.5c1.6 0 3 .55 4.13 1.62l3.1-3.1A11 11 0 0 0 2.3 7.2l3.64 2.8C6.8 7.4 9.18 5.5 12 5.5Z" />
        </Svg>
        <Text style={{ color: palette.ink, fontFamily: fonts.uiBold, fontSize: 15 }}>Continue with Google</Text>
      </TouchableOpacity>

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
