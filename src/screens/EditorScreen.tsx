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
          <>
            {(d.ideaCards || []).map((c, i) => (
              <View key={i} style={cardStyle}>
                <CardHead label={`IDEA ${i + 1}`} onRemove={() => a.removeIdeaCard(i)} />
                <Field label="TITLE" value={c.title} onChange={(v) => a.setIdeaCard(i, 'title', v)} bold />
                <Field label="ANGLE" value={c.angle} onChange={(v) => a.setIdeaCard(i, 'angle', v)} multiline rows={2} />
                <Field label="WHY NOW" value={c.why_now || ''} onChange={(v) => a.setIdeaCard(i, 'why_now', v)} multiline rows={2} />
              </View>
            ))}
            <AddButton label="Add idea" onPress={a.addIdeaCard} />
          </>
        )}

        {k === 'script' && (
          <>
            {(d.segments || []).map((sg, i) => (
              <View key={i} style={cardStyle}>
                <CardHead label={`SEGMENT ${i + 1}`} onRemove={() => a.removeSegment(i)} />
                <Field label="LABEL" value={sg.label} onChange={(v) => a.setSegment(i, 'label', v)} />
                <Field label="SAY · read on camera" value={sg.say} onChange={(v) => a.setSegment(i, 'say', v)} multiline rows={3} />
                <Field label="DIRECTION · not spoken" value={sg.direction || ''} onChange={(v) => a.setSegment(i, 'direction', v)} multiline rows={2} />
              </View>
            ))}
            <AddButton label="Add segment" onPress={a.addSegment} />
          </>
        )}

        {k === 'seo' && (
          <>
            <Field label="DESCRIPTION" value={d.desc || ''} onChange={(v) => a.setDraft('desc', v)} multiline rows={5} />
            <Field label="HASHTAGS · comma separated" value={d.tagsText || ''} onChange={(v) => a.setDraft('tagsText', v)} multiline rows={3} tags />
            <Field label="THUMBNAIL · visual" value={d.thumbVisual || ''} onChange={(v) => a.setDraft('thumbVisual', v)} multiline rows={2} />
            <Field label="THUMBNAIL · text overlay" value={d.thumbText || ''} onChange={(v) => a.setDraft('thumbText', v)} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const cardStyle = {
  borderWidth: 1,
  borderColor: palette.line,
  backgroundColor: palette.surface,
  borderRadius: 16,
  padding: 13,
  gap: 12,
} as const;

function CardHead({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={{ fontFamily: fonts.uiExtra, fontSize: 11.5, letterSpacing: 0.8, color: palette.accentLabel }}>{label}</Text>
      <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 12.5, color: palette.caputMortuum }}>Remove</Text>
      </TouchableOpacity>
    </View>
  );
}

function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ borderWidth: 1, borderColor: palette.lineInput, borderStyle: 'dashed', borderRadius: 14, paddingVertical: 13, alignItems: 'center' }}
    >
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.coffee }}>+ {label}</Text>
    </TouchableOpacity>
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
