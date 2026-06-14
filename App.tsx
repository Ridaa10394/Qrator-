import { useFonts } from 'expo-font';
import {
  Newsreader_400Regular,
  Newsreader_500Medium,
  Newsreader_500Medium_Italic,
  Newsreader_600SemiBold,
  Newsreader_600SemiBold_Italic,
} from '@expo-google-fonts/newsreader';
import {
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
  HankenGrotesk_800ExtraBold,
} from '@expo-google-fonts/hanken-grotesk';
import { YesevaOne_400Regular } from '@expo-google-fonts/yeseva-one';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BottomNav from './src/components/BottomNav';
import { AttachSheet, CameraOverlay, PickerSheet, Toast } from './src/components/Overlays';
import WhisperVoice from './src/components/WhisperVoice';
import BuildingScreen from './src/screens/BuildingScreen';
import ConnectScreen from './src/screens/ConnectScreen';
import EditorScreen from './src/screens/EditorScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import FeatureChatScreen from './src/screens/FeatureChatScreen';
import HandleScreen from './src/screens/HandleScreen';
import HomeScreen from './src/screens/HomeScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import LoadingScreen from './src/screens/LoadingScreen';
import LoginScreen from './src/screens/LoginScreen';
import PrompterScreen from './src/screens/PrompterScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SignupScreen from './src/screens/SignupScreen';
import StarterScreen from './src/screens/StarterScreen';
import TeleprompterScreen from './src/screens/TeleprompterScreen';
import TrendsScreen from './src/screens/TrendsScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { useQrator } from './src/state/useQrator';
import { palette } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const SCREENS: Record<string, React.ComponentType<any>> = {
  splash: LoadingScreen,
  login: LoginScreen,
  signup: SignupScreen,
  connect: ConnectScreen,
  handle: HandleScreen,
  starter: StarterScreen,
  building: BuildingScreen,
  welcome: WelcomeScreen,
  home: HomeScreen,
  feature: FeatureChatScreen,
  teleprompter: TeleprompterScreen,
  prompter: PrompterScreen,
  editor: EditorScreen,
  trends: TrendsScreen,
  profile: ProfileScreen,
  profileEdit: EditProfileScreen,
  library: LibraryScreen,
};

const NAV_SCREENS = ['home', 'library', 'trends', 'profile'];

export default function App() {
  const [loaded, error] = useFonts({
    Newsreader_400Regular,
    Newsreader_500Medium,
    Newsreader_500Medium_Italic,
    Newsreader_600SemiBold,
    Newsreader_600SemiBold_Italic,
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
    YesevaOne_400Regular,
  });

  const { state, actions } = useQrator();

  // Proceed once fonts load OR fail — never block the UI on fonts.
  const ready = loaded || !!error;

  const onReady = useCallback(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Splash auto-advances to login after ~2.6s.
  useEffect(() => {
    if (ready && state.screen === 'splash') {
      const t = setTimeout(() => actions.leaveSplash(), 2600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, state.screen]);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1 }} onLayout={onReady}>
          <LoadingScreen fontsReady={false} />
          <StatusBar style="dark" />
        </View>
      </SafeAreaProvider>
    );
  }

  const Screen = SCREENS[state.screen] || HomeScreen;
  const showNav = NAV_SCREENS.includes(state.screen);
  const darkBg = state.screen === 'prompter' || state.showCamera;
  const bg = state.screen === 'prompter' ? palette.bezel : palette.canvas;

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: bg }} onLayout={onReady}>
        <Screen s={state} a={actions} />
        {showNav && <BottomNav s={state} a={actions} />}

        {/* overlays (self-hide based on state) */}
        <PickerSheet s={state} a={actions} />
        <AttachSheet s={state} a={actions} />
        <WhisperVoice s={state} a={actions} />
        <CameraOverlay s={state} a={actions} />
        <Toast s={state} a={actions} />

        <StatusBar style={darkBg ? 'light' : 'dark'} />
      </View>
    </SafeAreaProvider>
  );
}
