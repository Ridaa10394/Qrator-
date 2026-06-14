import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import Orb from '../components/Orb';
import { dnaToTraits } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function ProfileScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const p = s.profile;
  const meta = s.channelInfo
    ? `${s.channelInfo.analyzedVideos} videos analyzed`
    : s.userType === 'new'
    ? 'Starter DNA'
    : 'Creator DNA';

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <Orb size={104} />
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 25, color: palette.ink, letterSpacing: -0.3, marginTop: 14 }}>{p.name}</Text>
        <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.muted }}>@{p.handle} · {meta}</Text>
        <View style={{ marginTop: 14 }}>
          <TouchableOpacity onPress={a.openProfileEdit} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: palette.ink, paddingVertical: 9, paddingHorizontal: 18, borderRadius: 13 }}>
            <Icon d="M5 18.5 4 20l1.5-1L17 7.5 16.5 7 5 18.5ZM15 5.5l3 3" size={14} color={palette.canvas} />
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.canvas }}>Edit profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1, color: palette.faint, marginTop: 22, marginHorizontal: 2, marginBottom: 11 }}>ACCOUNT</Text>
      <View style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, overflow: 'hidden' }}>
        <Row label="Name" value={p.name} />
        <Divider />
        <Row label="Email" value={p.email} />
        <Divider />
        <Row label="Channel" value={`youtube.com/@${p.handle}`} />
        <Divider />
        <View style={{ padding: 16 }}>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, color: palette.faint, letterSpacing: 0.3 }}>Bio</Text>
          <Text style={{ fontFamily: fonts.uiMed, fontSize: 14, color: palette.body, marginTop: 5, lineHeight: 20 }}>{p.bio}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginHorizontal: 2, marginBottom: 11 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 1, color: palette.faint }}>YOUR CREATOR DNA</Text>
        <TouchableOpacity onPress={a.openDnaEdit} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon d="M5 18.5 4 20l1.5-1L17 7.5 16.5 7 5 18.5ZM15 5.5l3 3" size={13} color={palette.caputMortuum} />
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.caputMortuum }}>Edit</Text>
        </TouchableOpacity>
      </View>
      <View style={{ gap: 11 }}>
        {dnaToTraits(s.dna, s.cadence).map((t) => (
          <View key={t.label} style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, paddingVertical: 15, paddingHorizontal: 17 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.dot }} />
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 0.6, color: palette.faint }}>{t.label.toUpperCase()}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 4 }}>
              <Text numberOfLines={1} style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.body, lineHeight: 20 }}>{t.value}</Text>
            </ScrollView>
          </View>
        ))}
      </View>

      <TouchableOpacity
        onPress={a.logout}
        style={{ marginTop: 22, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, paddingVertical: 15, borderRadius: 16, alignItems: 'center' }}
      >
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 14.5, color: palette.caputMortuum, letterSpacing: 0.2 }}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, padding: 16 }}>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, color: palette.faint, letterSpacing: 0.3 }}>{label}</Text>
      <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: fonts.uiSemi, fontSize: 14.5, color: palette.ink, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: '#EFE6D7', marginHorizontal: 16 }} />;
}
