import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function EditorScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const k = s.editKind;
  const d = s.editDraft;
  const title = ({ idea: 'Edit ideas', script: 'Edit script', seo: 'Edit SEO' } as Record<string, string>)[k || ''] || 'Edit';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: palette.canvas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: palette.line }}>
        <TouchableOpacity onPress={a.cancelEdit}>
          <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.bodyMuted }}>Cancel</Text>
        </TouchableOpacity>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, letterSpacing: -0.2 }}>{title}</Text>
        <TouchableOpacity onPress={a.saveEdit}>
          <Text style={{ fontFamily: fonts.uiExtra, fontSize: 15, color: palette.caputMortuum }}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingBottom: 40, gap: 15 }}>
        <Field label="TITLE" value={d.title || ''} onChange={(v) => a.setDraft('title', v)} bold />

        {k === 'idea' && (
          <Field label="IDEAS · one per line" value={d.ideasText || ''} onChange={(v) => a.setDraft('ideasText', v)} multiline rows={7} />
        )}

        {k === 'script' && (
          <>
            <Field label="HOOK" value={d.hook || ''} onChange={(v) => a.setDraft('hook', v)} multiline rows={3} />
            <Field label="INTRO" value={d.intro || ''} onChange={(v) => a.setDraft('intro', v)} multiline rows={3} />
            <Field label="MAIN POINTS · one per line" value={d.pointsText || ''} onChange={(v) => a.setDraft('pointsText', v)} multiline rows={5} />
            <Field label="CALL TO ACTION" value={d.cta || ''} onChange={(v) => a.setDraft('cta', v)} multiline rows={3} />
          </>
        )}

        {k === 'seo' && (
          <>
            <Field label="DESCRIPTION" value={d.desc || ''} onChange={(v) => a.setDraft('desc', v)} multiline rows={5} />
            <Field label="HASHTAGS · comma separated" value={d.tagsText || ''} onChange={(v) => a.setDraft('tagsText', v)} multiline rows={3} tags />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label, value, onChange, multiline, rows = 1, bold, tags,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  bold?: boolean;
  tags?: boolean;
}) {
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 12, color: palette.muted, letterSpacing: 0.4, marginLeft: 2 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        style={{
          marginTop: 6, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, borderRadius: 14,
          paddingHorizontal: 15, paddingVertical: 13, fontSize: multiline ? 14.5 : 15,
          fontFamily: bold ? fonts.uiSemi : tags ? fonts.uiSemi : fonts.ui,
          color: tags ? palette.slateGray : bold ? palette.ink : palette.body,
          lineHeight: multiline ? 22 : undefined,
          minHeight: multiline ? rows * 24 + 26 : undefined,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}
