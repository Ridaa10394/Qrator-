import React, { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import Orb from '../components/Orb';
import { TrendCard } from '../data';
import { fonts, palette } from '../theme';
import { ScreenProps } from './props';

export default function TrendsScreen({ s, a }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const niche = s.dna?.niche;

  // Load once when the tab opens; manual Refresh re-fetches.
  useEffect(() => {
    if (!s.trends && !s.trendsLoading && !s.trendsError) a.loadTrends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 130 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 30, color: palette.ink, letterSpacing: -0.4 }}>Trends</Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted, marginTop: 5 }}>
            {niche ? `What ${niche} is searching for right now` : 'What your niche is searching for right now'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={a.refreshTrends}
          disabled={s.trendsLoading}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 13, paddingVertical: 9, paddingHorizontal: 13, opacity: s.trendsLoading ? 0.5 : 1, marginTop: 4 }}
        >
          <Icon d="M4 4v6h6M20 20v-6h-6M20 9a8 8 0 0 0-14-3M4 15a8 8 0 0 0 14 3" size={15} color={palette.caputMortuum} strokeWidth={2.1} />
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.caputMortuum }}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 20 }}>
        {s.trendsLoading ? (
          <LoadingState niche={niche} />
        ) : s.trendsError ? (
          <ErrorState message={s.trendsError} onRetry={a.refreshTrends} />
        ) : !s.trends || s.trends.length === 0 ? (
          <EmptyState onRetry={a.refreshTrends} />
        ) : (
          <View style={{ gap: 11 }}>
            {s.trends.map((t, i) => (
              <TrendRow key={`${t.title}-${i}`} t={t} n={i + 1} open={s.expandedTrend === i} onToggle={() => a.toggleTrend(i)} onMake={() => a.makeFromTrend(t.prompt_seed)} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function LoadingState({ niche }: { niche?: string | null }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 54 }}>
      <View style={{ width: 76, height: 76 }}><Orb size={76} /></View>
      <Text style={{ fontFamily: fonts.displaySemi, fontSize: 19, color: palette.ink, marginTop: 18, letterSpacing: -0.2 }}>Scanning YouTube & Google…</Text>
      <Text style={{ fontFamily: fonts.ui, fontSize: 13.5, color: palette.muted, marginTop: 6, textAlign: 'center', maxWidth: 260, lineHeight: 19 }}>
        {niche ? `Finding what's trending in ${niche} and tuning it to your DNA.` : 'Finding what your niche is searching for and tuning it to your DNA.'}
      </Text>
    </View>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 46, paddingHorizontal: 16 }}>
      <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: '#F0E2E2', alignItems: 'center', justifyContent: 'center' }}>
        <Icon d="M12 8v5M12 16.5v.5M10.3 4l-7 12a2 2 0 0 0 1.7 3h14a2 2 0 0 0 1.7-3l-7-12a2 2 0 0 0-3.4 0Z" size={24} color={palette.caputMortuum} strokeWidth={2} />
      </View>
      <Text style={{ fontFamily: fonts.uiMed, fontSize: 14, color: palette.bodyMuted, marginTop: 14, textAlign: 'center', maxWidth: 280, lineHeight: 20 }}>{message}</Text>
      <TouchableOpacity onPress={onRetry} style={{ marginTop: 16, backgroundColor: palette.ink, paddingVertical: 11, paddingHorizontal: 22, borderRadius: 13 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: palette.canvas }}>Try again</Text>
      </TouchableOpacity>
    </View>
  );
}

function EmptyState({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 46, paddingHorizontal: 16, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.lineInput, borderStyle: 'dashed', borderRadius: 18 }}>
      <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: palette.muted }}>No trends to show yet.</Text>
      <TouchableOpacity onPress={onRetry} style={{ marginTop: 14, backgroundColor: palette.ink, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: palette.canvas }}>Scan again</Text>
      </TouchableOpacity>
    </View>
  );
}

function TrendRow({ t, n, open, onToggle, onMake }: { t: TrendCard; n: number; open: boolean; onToggle: () => void; onMake: () => void }) {
  return (
    <View style={{ backgroundColor: palette.surface, borderWidth: 1, borderColor: open ? '#D8CDB8' : palette.line, borderRadius: 18, overflow: 'hidden' }}>
      <TouchableOpacity activeOpacity={0.85} onPress={onToggle} style={{ padding: 15, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: '#EDE4D3', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
          <Text style={{ fontFamily: fonts.uiExtra, fontSize: 13, color: palette.coffee }}>{n}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <Text style={{ flex: 1, fontFamily: fonts.uiBold, fontSize: 15, color: palette.ink, lineHeight: 20 }}>{t.title}</Text>
            <Icon d={open ? 'M6 15l6-6 6 6' : 'M9 6l6 6-6 6'} size={16} color="#C3B89F" strokeWidth={2.2} />
          </View>
          {!!t.hook && <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: palette.bodyMuted, marginTop: 3, lineHeight: 18 }}>{t.hook}</Text>}
          {!!t.format && (
            <View style={{ alignSelf: 'flex-start', marginTop: 9, backgroundColor: '#E7ECF1', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 0.4, color: palette.slateGray }}>{t.format.toUpperCase()}</Text>
            </View>
          )}
          <Text numberOfLines={open ? undefined : 2} style={{ fontFamily: fonts.uiSemi, fontSize: 12, color: palette.accentLabel, lineHeight: 17, marginTop: 8 }}>🔥 {t.why_now}</Text>
        </View>
      </TouchableOpacity>

      {open && (
        <View style={{ paddingHorizontal: 15, paddingBottom: 15, paddingTop: 2, gap: 13 }}>
          {!!t.search_terms?.length && (
            <View>
              <Text style={sectionLabel}>REAL SEARCHES</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 7 }}>
                {t.search_terms.map((q, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#E7ECF1', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
                    <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-3.6-3.6" size={11} color={palette.slateGray} strokeWidth={2} />
                    <Text style={{ fontFamily: fonts.uiSemi, fontSize: 12, color: palette.slateGray }}>{q}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {!!t.evidence?.length && (
            <View>
              <Text style={sectionLabel}>TRENDING NOW</Text>
              <View style={{ gap: 6, marginTop: 7 }}>
                {t.evidence.map((e, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: palette.coffee, marginTop: 6 }} />
                    <Text style={{ flex: 1, fontFamily: fonts.uiMed, fontSize: 12.5, color: palette.bodyMuted, lineHeight: 18 }}>{e}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={onMake}
            style={{ borderWidth: 1, borderColor: '#DDD0BC', backgroundColor: '#F4ECDD', borderRadius: 12, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 2 }}
          >
            <Icon d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2 1 2.1h5c.1-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" size={16} color={palette.caputMortuum} strokeWidth={2} />
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 13.5, color: palette.caputMortuum }}>Make this → Brainstorm</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const sectionLabel = { fontFamily: fonts.uiBold, fontSize: 10.5, letterSpacing: 0.7, color: palette.faint } as const;
