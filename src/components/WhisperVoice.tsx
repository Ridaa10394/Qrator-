// On-device Whisper voice input (native). Captures mic PCM via @fugood/react-native-audio-pcm-stream,
// converts to 16 kHz Float32, and transcribes locally with react-native-executorch (whisper-tiny-en).
// Record-then-transcribe: tap mic -> speak -> tap send -> transcribe the clip -> submit to chat.
// Requires a custom dev build (native modules); Expo Go can't run this. Web uses WhisperVoice.web.tsx.
import { Buffer } from 'buffer';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, PermissionsAndroid, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// @ts-ignore — package ships its types under a different module name ("react-native-live-audio-stream")
import LiveAudioStream from '@fugood/react-native-audio-pcm-stream';
import { initExecutorch, useSpeechToText, WHISPER_TINY_EN } from 'react-native-executorch';
import { ExpoResourceFetcher } from 'react-native-executorch-expo-resource-fetcher';
import Icon from './Icon';
import Orb from './Orb';
import { fonts, palette } from '../theme';
import { ScreenProps } from '../screens/props';

// Register the on-device model fetcher once, before any executorch API runs.
initExecutorch({ resourceFetcher: ExpoResourceFetcher });

const SAMPLE_RATE = 16000;

// Minimal typed view over the (untyped) PCM stream module.
const Audio = LiveAudioStream as {
  init: (o: { sampleRate: number; channels: number; bitsPerSample: number; audioSource?: number; bufferSize?: number }) => void;
  start: () => void;
  stop: () => Promise<string>;
  on: (event: 'data', cb: (data: string) => void) => void;
};

type Phase = 'idle' | 'recording' | 'transcribing';

export default function WhisperVoice({ s, a }: ScreenProps) {
  const stt = useSpeechToText({ model: WHISPER_TINY_EN });
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>('idle');
  const chunks = useRef<Float32Array[]>([]);
  const total = useRef(0);
  const started = useRef(false);

  // Start recording when the overlay opens and the model is ready; abort if it closes mid-record.
  useEffect(() => {
    if (s.showVoice && stt.isReady && !started.current) startRecording();
    if (!s.showVoice && started.current) abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.showVoice, stt.isReady]);

  const startRecording = async () => {
    try {
      if (Platform.OS === 'android') {
        const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (res !== PermissionsAndroid.RESULTS.GRANTED) { a.cancelVoice(); return; }
      }
      chunks.current = [];
      total.current = 0;
      Audio.init({ sampleRate: SAMPLE_RATE, channels: 1, bitsPerSample: 16, audioSource: 6, bufferSize: 4096 });
      Audio.on('data', (b64: string) => {
        const buf = Buffer.from(b64, 'base64'); // little-endian PCM16
        const n = Math.floor(buf.length / 2);
        const f = new Float32Array(n);
        for (let i = 0; i < n; i++) f[i] = buf.readInt16LE(i * 2) / 32768;
        chunks.current.push(f);
        total.current += n;
      });
      Audio.start();
      started.current = true;
      setPhase('recording');
    } catch {
      a.cancelVoice();
    }
  };

  const abort = async () => {
    try { await Audio.stop(); } catch {}
    started.current = false;
    chunks.current = [];
    total.current = 0;
    setPhase('idle');
  };

  const onSend = async () => {
    if (phase !== 'recording') return;
    try { await Audio.stop(); } catch {}
    started.current = false;
    if (total.current === 0) { a.submitVoice(''); setPhase('idle'); return; }
    setPhase('transcribing');
    const merged = new Float32Array(total.current);
    let off = 0;
    for (const c of chunks.current) { merged.set(c, off); off += c.length; }
    chunks.current = [];
    total.current = 0;
    try {
      const result = await stt.transcribe(merged);
      setPhase('idle');
      a.submitVoice(result.text || '');
    } catch {
      setPhase('idle');
      a.submitVoice('');
    }
  };

  if (!s.showVoice) return null;

  const status = stt.error
    ? 'Voice model failed to load'
    : !stt.isReady
    ? `Loading voice model… ${Math.round((stt.downloadProgress || 0) * 100)}%`
    : phase === 'transcribing'
    ? 'Transcribing…'
    : 'Listening… tap to transcribe';

  const busy = !!stt.error || !stt.isReady || phase === 'transcribing';

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(26,36,54,0.72)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, zIndex: 80 }}>
      <TouchableOpacity onPress={() => a.cancelVoice()} style={{ position: 'absolute', top: insets.top + 14, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(242,235,223,0.14)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon d="M6 6l12 12M18 6L6 18" size={20} color={palette.canvas} strokeWidth={2.4} />
      </TouchableOpacity>
      <View style={{ width: 180, height: 180, alignItems: 'center', justifyContent: 'center' }}>
        <Orb size={140} />
      </View>
      <Text style={{ fontFamily: fonts.uiSemi, fontSize: 15, color: palette.canvas, marginTop: 24, textAlign: 'center', maxWidth: 300, lineHeight: 22 }}>{status}</Text>

      {busy ? (
        <ActivityIndicator color={palette.tan} style={{ marginTop: 28, height: 64 }} />
      ) : (
        <TouchableOpacity onPress={onSend} style={{ marginTop: 28, width: 64, height: 64, borderRadius: 32, backgroundColor: palette.caputMortuum, alignItems: 'center', justifyContent: 'center' }}>
          <Icon d="M5 12.5l4.5 4.5L19 7.5" size={24} color={palette.canvas} strokeWidth={2.6} />
        </TouchableOpacity>
      )}
      <Text style={{ fontFamily: fonts.uiSemi, fontSize: 12.5, color: 'rgba(242,235,223,0.7)', marginTop: 14 }}>Tap ✓ to add it to your message</Text>
    </View>
  );
}
