import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard, ScrollView, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import Icon from '../components/Icon';
import Orb from '../components/Orb';
import { ICON, Item, estDuration, featMeta, formatTs, kindMeta, scriptSegmentsView } from '../data';
import { Message } from '../state/useQrator';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

const cardLabelFor = (k: string) => ({ idea: 'Video ideas', script: 'Full script', seo: 'SEO kit' } as Record<string, string>)[k] || '';
const placeholderFor = (f: string) => ({ idea: 'Describe your channel…', script: 'Topic or angle…', seo: 'Video topic…' } as Record<string, string>)[f] || 'Type a message…';

export default function FeatureChatScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const m = featMeta[s.feature];
  const messages = s.chats[s.feature] || [];
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(t);
  }, [messages.length]);

  // Manual keyboard avoidance — resets cleanly on hide (incl. programmatic Keyboard.dismiss()),
  // which the built-in KeyboardAvoidingView didn't on Android (left a gap below the input).
  const [kb, setKb] = useState(0);
  useEffect(() => {
    const subs = [
      Keyboard.addListener('keyboardDidShow', (e) => setKb(e.endCoordinates?.height ?? 0)),
      Keyboard.addListener('keyboardWillShow', (e) => setKb(e.endCoordinates?.height ?? 0)),
      Keyboard.addListener('keyboardDidHide', () => setKb(0)),
      Keyboard.addListener('keyboardWillHide', () => setKb(0)),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, []);

  const sendActive = !!((s.chatInput && s.chatInput.trim()) || s.pendingPhoto || s.pendingImport);
  const pImp = s.pendingImport ? s.items[s.pendingImport] : null;
  const pImpKm = pImp ? kindMeta(pImp.kind) : null;

  return (
    <View style={{ flex: 1, paddingBottom: kb }}>
      {/* header */}
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: palette.canvas, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: palette.line }}>
        <TouchableOpacity onPress={a.backHome} style={{ width: 38, height: 38, borderRadius: 13, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M15 6l-6 6 6 6" size={18} color={palette.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: m.iconBg, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d={m.icon} size={20} color={m.iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, letterSpacing: -0.2 }}>{m.name}</Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: palette.muted }}>{m.sub}</Text>
        </View>
      </View>

      {/* messages */}
      <ScrollView ref={scrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 14 }}>
        {messages.map((msg) => (
          <MessageRow key={msg.id} msg={msg} s={s} a={a} />
        ))}
      </ScrollView>

      {/* input bar */}
      <View style={{ paddingHorizontal: 14, paddingTop: 10, paddingBottom: insets.bottom + 12, backgroundColor: palette.canvas, borderTopWidth: 1, borderTopColor: palette.line }}>
        {s.pendingPhoto && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 9, paddingLeft: 2 }}>
            <LinearGradient colors={['#D5B893', '#9A6A4B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <PersonGlyph size={22} />
            </LinearGradient>
            <Text style={{ fontFamily: fonts.uiSemi, fontSize: 13, color: palette.bodyMuted }}>Photo attached</Text>
            <TouchableOpacity onPress={a.removePhoto} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#E6DDCC', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' }}>
              <Icon d="M6 6l12 12M18 6L6 18" size={11} color={palette.bodyMuted} strokeWidth={2.6} />
            </TouchableOpacity>
          </View>
        )}
        {pImp && pImpKm && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9, padding: 8, paddingRight: 10, backgroundColor: palette.surface, borderWidth: 1, borderColor: '#D8CDB8', borderRadius: 14 }}>
            <LinearGradient colors={pImpKm.color as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
              <Icon d={ICON[pImp.kind]} size={18} color={palette.canvas} />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.uiExtra, fontSize: 10.5, letterSpacing: 0.5, color: palette.accentLabel }}>IMPORTED {pImpKm.label.toUpperCase()}</Text>
              <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.ink }}>{pImp.title}</Text>
            </View>
            <TouchableOpacity onPress={a.removeImport} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#E6DDCC', alignItems: 'center', justifyContent: 'center' }}>
              <Icon d="M6 6l12 12M18 6L6 18" size={11} color={palette.bodyMuted} strokeWidth={2.6} />
            </TouchableOpacity>
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <TouchableOpacity onPress={a.openAttach} style={{ width: 46, height: 46, borderRadius: 15, borderWidth: 1, borderColor: palette.lineInput, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon d="M12 6v12M6 12h12" size={22} color={palette.caputMortuum} strokeWidth={2.3} />
          </TouchableOpacity>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderRadius: 16, paddingLeft: 15, paddingRight: 6, paddingVertical: 6, minHeight: 46 }}>
            <TextInput
              value={s.chatInput}
              onChangeText={a.onChatInput}
              placeholder={placeholderFor(s.feature)}
              placeholderTextColor="#B6AC97"
              multiline
              // grows line-by-line up to ~4 lines (lineHeight 20 × 4 + padding ≈ 94), then scrolls internally
              style={{ flex: 1, fontFamily: fonts.ui, fontSize: 14.5, lineHeight: 20, color: palette.ink, paddingTop: 7, paddingBottom: 7, maxHeight: 96 }}
            />
            <TouchableOpacity onPress={a.openVoice} style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: '#EDE4D3', alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                <Rect x={9} y={3} width={6} height={11} rx={3} fill={palette.caputMortuum} />
                <Path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21" stroke={palette.caputMortuum} strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={a.sendChat} style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: sendActive ? palette.caputMortuum : '#C9C0B0', alignItems: 'center', justifyContent: 'center' }}>
            <Icon d="M5 12h14M13 6l6 6-6 6" size={20} color={palette.canvas} strokeWidth={2.3} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function MessageRow({ msg, s, a }: { msg: Message; s: ScreenProps['s']; a: ScreenProps['a'] }) {
  const isUser = msg.role === 'user';

  if (msg.kind === 'text' && isUser) {
    return (
      <View style={{ alignItems: 'flex-end' }}>
        <View style={{ maxWidth: '80%', backgroundColor: palette.ink, borderRadius: 20, borderBottomRightRadius: 5, paddingVertical: 11, paddingHorizontal: 15 }}>
          <Text style={{ fontFamily: fonts.uiMed, fontSize: 14.5, color: palette.canvas, lineHeight: 20 }}>{msg.text}</Text>
        </View>
      </View>
    );
  }

  if (msg.kind === 'import') {
    const km = kindMeta(msg.srcKind || 'idea');
    return (
      <View style={{ alignItems: 'flex-end' }}>
        <View style={{ maxWidth: '82%', backgroundColor: palette.surface, borderWidth: 1, borderColor: '#D8CDB8', borderRadius: 18, borderBottomRightRadius: 5, paddingVertical: 10, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <LinearGradient colors={km.color as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }}>
            <Icon d={ICON[msg.srcKind || 'idea']} size={15} color={palette.canvas} />
          </LinearGradient>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontFamily: fonts.uiExtra, fontSize: 10.5, letterSpacing: 0.5, color: palette.accentLabel }}>IMPORTED {km.label.toUpperCase()}</Text>
            <Text numberOfLines={1} style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: palette.ink }}>{msg.text}</Text>
          </View>
        </View>
      </View>
    );
  }

  if (msg.kind === 'photo') {
    return (
      <View style={{ alignItems: 'flex-end' }}>
        <LinearGradient colors={['#D5B893', '#9A6A4B']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ width: 150, height: 150, borderRadius: 20, borderBottomRightRadius: 5, alignItems: 'center', justifyContent: 'center' }}>
          <PersonGlyph size={58} />
        </LinearGradient>
        {!!msg.text && <Text style={{ fontFamily: fonts.ui, fontSize: 12.5, color: palette.muted, textAlign: 'right', marginTop: 5 }}>{msg.text}</Text>}
      </View>
    );
  }

  if (msg.kind === 'typing') {
    return (
      <View style={{ flexDirection: 'row', gap: 9, alignItems: 'center' }}>
        <View style={{ width: 28, height: 28 }}><Orb size={28} /></View>
        <View style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 20, borderTopLeftRadius: 5, paddingVertical: 13, paddingHorizontal: 16, flexDirection: 'row', gap: 5 }}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#C7BBA3' }} />
          ))}
        </View>
      </View>
    );
  }

  if (msg.kind === 'text') {
    // ai text
    return (
      <View style={{ flexDirection: 'row', gap: 9, maxWidth: '88%' }}>
        <View style={{ width: 28, height: 28 }}><Orb size={28} /></View>
        <View style={{ flex: 1, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 20, borderTopLeftRadius: 5, paddingVertical: 11, paddingHorizontal: 15 }}>
          <Text style={{ fontFamily: fonts.ui, fontSize: 14.5, color: palette.body, lineHeight: 21 }}>{msg.text}</Text>
        </View>
      </View>
    );
  }

  if (msg.kind === 'card' && msg.itemId) {
    const it = s.items[msg.itemId];
    if (!it) return null;
    return <GeneratedCard it={it} saved={s.saved.includes(it.id)} a={a} />;
  }

  return null;
}

function GeneratedCard({ it, saved, a }: { it: Item; saved: boolean; a: ScreenProps['a'] }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9, marginLeft: 4 }}>
        <View style={{ width: 24, height: 24 }}><Orb size={24} /></View>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.muted }}>Tuned to your DNA</Text>
      </View>
      <View style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, overflow: 'hidden' }}>
        <View style={{ padding: 16 }}>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 11.5, letterSpacing: 0.6, color: palette.accentLabel, marginBottom: 5 }}>{cardLabelFor(it.kind).toUpperCase()}</Text>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: palette.ink, marginBottom: 12, lineHeight: 22, letterSpacing: -0.2 }}>{it.title}</Text>

          {it.kind === 'idea' && (
            <View style={{ gap: 14 }}>
              {(it.ideaCards?.length ? it.ideaCards : (it.ideas || []).map((t) => ({ title: t, angle: '', why_now: undefined }))).map((c, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                  <NumBadge n={i + 1} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.uiBold, fontSize: 14.5, lineHeight: 20, color: palette.ink }}>{c.title}</Text>
                    {!!c.angle && <Text style={{ fontFamily: fonts.ui, fontSize: 13, lineHeight: 19, color: palette.bodyMuted, marginTop: 3 }}>{c.angle}</Text>}
                    {!!c.why_now && <Text style={{ fontFamily: fonts.uiSemi, fontSize: 11.5, lineHeight: 17, color: palette.accentLabel, marginTop: 4 }}>WHY NOW · {c.why_now}</Text>}
                  </View>
                </View>
              ))}
            </View>
          )}

          {it.kind === 'script' && (
            <View style={{ gap: 12 }}>
              <Text style={{ fontFamily: fonts.uiSemi, fontSize: 12, color: palette.faint, marginTop: -4 }}>
                ~{formatTs(estDuration(it))} on camera · {scriptSegmentsView(it).length} segments
              </Text>
              {scriptSegmentsView(it).map((sg, i) => (
                <View key={i} style={{ borderLeftWidth: 2, borderLeftColor: '#E0D4BF', paddingLeft: 11 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={{ fontFamily: fonts.uiExtra, fontSize: 11, color: palette.coffee, backgroundColor: '#EDE4D3', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1, overflow: 'hidden' }}>{sg.ts}</Text>
                    <Text style={{ fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 0.5, color: palette.faint }}>{sg.label.toUpperCase()}</Text>
                  </View>
                  <Text style={scriptBody}>{sg.say}</Text>
                  {!!sg.direction && (
                    <Text style={{ fontFamily: fonts.uiMed, fontSize: 12.5, lineHeight: 18, color: palette.slateGray, marginTop: 4 }}>🎬 {sg.direction}</Text>
                  )}
                </View>
              ))}
              <TouchableOpacity
                onPress={() => { a.saveItem(it.id); a.promptFromScript(it.id); }}
                style={{ borderWidth: 1, borderColor: '#DDD0BC', backgroundColor: '#F4ECDD', borderRadius: 12, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                  <Rect x={3} y={5} width={18} height={12} rx={2} stroke={palette.caputMortuum} strokeWidth={2} />
                  <Path d="M8 21h8M12 17v4" stroke={palette.caputMortuum} strokeWidth={2} strokeLinecap="round" />
                </Svg>
                <Text style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: palette.caputMortuum }}>Open in Teleprompter</Text>
              </TouchableOpacity>
            </View>
          )}

          {it.kind === 'seo' && (
            <View style={{ gap: 12 }}>
              <Block label="TITLE"><Text style={{ fontFamily: fonts.uiBold, fontSize: 15.5, lineHeight: 21, color: palette.ink }}>{it.seoTitle}</Text></Block>
              <Block label="DESCRIPTION"><Text style={{ fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: palette.bodyMuted }}>{it.desc}</Text></Block>
              <Block label="HASHTAGS">
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                  {(it.tags || []).map((t, i) => (
                    <Text key={i} style={{ fontFamily: fonts.uiSemi, fontSize: 12.5, color: palette.slateGray, backgroundColor: '#E7ECF1', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5, overflow: 'hidden' }}>{t}</Text>
                  ))}
                </View>
              </Block>
              {it.thumbnail && (
                <Block label="THUMBNAIL CONCEPT">
                  <Text style={{ fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: palette.bodyMuted }}>{it.thumbnail.visual}</Text>
                  {!!it.thumbnail.text_overlay && (
                    <View style={{ alignSelf: 'flex-start', marginTop: 7, backgroundColor: palette.ink, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
                      <Text style={{ fontFamily: fonts.uiExtra, fontSize: 13, color: palette.canvas, letterSpacing: 0.3 }}>{it.thumbnail.text_overlay}</Text>
                    </View>
                  )}
                </Block>
              )}
            </View>
          )}
        </View>

        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#EBE1CF' }}>
          <TouchableOpacity onPress={() => a.openEditor(it.id, 'feature')} style={{ flex: 1, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
            <Icon d="M5 18.5 4 20l1.5-1L17 7.5 16.5 7 5 18.5ZM15 5.5l3 3" size={15} color={palette.ink} />
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: palette.ink }}>Edit</Text>
          </TouchableOpacity>
          <View style={{ width: 1, backgroundColor: '#EBE1CF' }} />
          <TouchableOpacity onPress={() => a.saveItem(it.id)} style={{ flex: 1, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
            <Icon
              d={saved ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 4h12v16l-6-3.5L6 20V4Z'}
              size={15}
              color={saved ? palette.coffee : palette.ink}
            />
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: saved ? palette.coffee : palette.ink }}>{saved ? 'Saved' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const scriptBody = { fontFamily: fonts.uiMed, fontSize: 14.5, lineHeight: 21, color: palette.body } as const;

function Block({ label, labelColor, children }: { label: string; labelColor?: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 11, color: labelColor || palette.faint, marginBottom: 4, letterSpacing: 0.5 }}>{label}</Text>
      {children}
    </View>
  );
}

function NumBadge({ n, small }: { n: number; small?: boolean }) {
  const d = small ? 20 : 22;
  return (
    <View style={{ width: d, height: d, borderRadius: small ? 6 : 7, backgroundColor: '#EDE4D3', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.uiExtra, fontSize: small ? 11 : 12, color: palette.coffee }}>{n}</Text>
    </View>
  );
}

function PersonGlyph({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={9} r={4} fill="rgba(255,250,242,0.92)" />
      <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="rgba(255,250,242,0.92)" />
    </Svg>
  );
}
