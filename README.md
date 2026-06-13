# Qrator

A mobile app for creators — turn a spoken idea into ideas, scripts, SEO kits and a
teleprompter-ready read, all tuned to your **Creator DNA**. Built with **Expo + React Native**.

This is a faithful implementation of the design exported from Claude Design
(the chic, earthy/editorial direction with the gradient "Q" logo and the Creator DNA orb).

## Run it on your phone

1. Install the **Expo Go** app from the App Store / Play Store.
2. In this folder, start the dev server:
   ```
   npm install      # first time only
   npm start
   ```
3. Scan the QR code in the terminal with your phone (Camera app on iOS, Expo Go on Android).
   The app loads on your device with live reload.

To open a simulator instead: press `i` (iOS, macOS only) or `a` (Android) in the terminal.

## What's implemented

The full prototype flow:

- **Login** (email/password + Continue with Google) → **Connect YouTube** (or "I'm just starting")
- **Building your Creator DNA** (animated) → **Welcome** moment
- **Home** — "Tonight's session" hero, the studio grid (Brainstorm · Script · SEO Kit · Teleprompter),
  a Growth Coach nudge, and saved work in **Ideas / Scripts / SEO** tabs
- **Feature chats** with a real input bar: text, **mic** (voice → live transcription, sends only on tap),
  **camera**, and **+** to import from your library
- **Import rules**: Brainstorm imports scripts · Script imports ideas · SEO imports both
- **Generated cards** with **Edit** (full manual editor) and **Save**
- **Teleprompter** — pick a script, dark reading view with auto-scroll, speed/font/mirror/restart
- **Library**, **Growth Coach**, **Creator DNA profile** (with new/established toggle)
- Bottom navigation + center create button, picker/attach sheets, toast

## Project structure

```
App.tsx                 root: font loading, screen switcher, nav + overlays
src/theme.ts            earthy palette + font families
src/data.ts             content, icons, and generation logic
src/state/useQrator.ts  the app state machine (ported from the prototype)
src/components/         Orb, QLogo, Icon, BottomNav, Overlays
src/screens/            one file per screen
```

## Notes / next steps

- Voice, camera, Google sign-in and the YouTube connection are **realistic mock interactions**
  (right for a prototype). Wiring them to real services is the natural next step:
  - `expo-av` / `expo-speech-recognition` for real dictation
  - `expo-camera` for the real viewfinder + capture
  - Google OAuth + the YouTube Data API for the channel connection
- There is **no direct-publish to YouTube** by design.
- Saved data lives in memory for now — add `@react-native-async-storage/async-storage`
  (or a backend) to persist ideas/scripts/SEO between launches.
