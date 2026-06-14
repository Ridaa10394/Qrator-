// Web has no on-device Whisper (native modules don't bundle for web). Render the existing
// mock voice overlay so the web build still works for everything else. Metro auto-resolves
// this `.web.tsx` for web and `WhisperVoice.tsx` for native.
import React from 'react';
import { VoiceOverlay } from './Overlays';
import { ScreenProps } from '../screens/props';

export default function WhisperVoice({ s, a }: ScreenProps) {
  return <VoiceOverlay s={s} a={a} />;
}
