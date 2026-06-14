// Supabase client factories for Edge Functions.
//   getUser(req)  -> the authenticated caller (from their JWT), or null
//   adminClient() -> service-role client that BYPASSES RLS (for channels/videos/personas writes)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

export function adminClient() {
  return createClient(SUPABASE_URL, SERVICE_KEY);
}

export async function getUser(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data } = await userClient.auth.getUser();
  return data.user;
}
