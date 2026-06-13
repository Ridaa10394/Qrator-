// Supabase client for the Qrator app.
// The anon key is safe to ship in the client — every table is protected by
// Row Level Security (see supabase/schema.sql). Secrets (service role key,
// YouTube API key) must NEVER live here; they belong in Edge Functions.
import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Copy .env.example to .env and fill in your project values.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,        // persist the session on-device
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,    // no URL-based session detection on native
  },
});

// Refresh the auth token while the app is foregrounded, pause it when backgrounded.
AppState.addEventListener('change', (next) => {
  if (next === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
