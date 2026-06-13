// Supabase Edge Function: analyze-channel
// Flow: { handle } -> resolve channel via YouTube Data API -> fetch top videos ->
//       compute deterministic stats -> Gemini 2.5 Flash distills the persona ->
//       persist channels/videos/user_channels/personas -> return summary to the app.
//
// Secrets required (set via `supabase secrets set`):
//   YOUTUBE_API_KEY, GEMINI_API_KEY
// Auto-provided by Supabase:
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const YT_KEY = Deno.env.get('YOUTUBE_API_KEY')!;
const GEMINI_KEY = Deno.env.get('GEMINI_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const YT = 'https://www.googleapis.com/youtube/v3';
const GEMINI_MODEL = 'gemini-2.5-flash';
const MAX_VIDEOS_FOR_PERSONA = 25; // cap tokens sent to Gemini (free-tier friendly)

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// ---- helpers --------------------------------------------------------------

// Accept "@handle", "handle", or a full YouTube URL; return a clean "@handle".
function normalizeHandle(input: string): string {
  let h = (input || '').trim();
  if (h.includes('youtube.com') || h.includes('youtu.be')) {
    const m = h.match(/@([A-Za-z0-9._-]+)/) || h.match(/\/(?:c|user|channel)\/([A-Za-z0-9._-]+)/);
    if (m) h = m[1];
  }
  return '@' + h.replace(/^@/, '');
}

async function ytGet(path: string, params: Record<string, string>): Promise<any> {
  const url = new URL(`${YT}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set('key', YT_KEY);
  const res = await fetch(url.toString());
  const body = await res.json();
  if (!res.ok) throw new Error(`YouTube ${path}: ${body?.error?.message || res.status}`);
  return body;
}

async function resolveChannel(handle: string): Promise<any> {
  const part = 'snippet,statistics,contentDetails';
  // Primary: forHandle (1 unit, cheap). Fall back to forUsername, then search.
  let r = await ytGet('channels', { part, forHandle: handle });
  if (r.items?.length) return r.items[0];
  r = await ytGet('channels', { part, forUsername: handle.replace(/^@/, '') });
  if (r.items?.length) return r.items[0];
  const s = await ytGet('search', { part: 'snippet', q: handle.replace(/^@/, ''), type: 'channel', maxResults: '1' });
  const id = s.items?.[0]?.id?.channelId;
  if (!id) throw new Error(`No channel found for ${handle}`);
  r = await ytGet('channels', { part, id });
  if (!r.items?.length) throw new Error(`No channel found for ${handle}`);
  return r.items[0];
}

async function fetchVideos(uploadsPlaylistId: string): Promise<any[]> {
  const pl = await ytGet('playlistItems', {
    part: 'snippet,contentDetails',
    playlistId: uploadsPlaylistId,
    maxResults: '50',
  });
  const ids = (pl.items || []).map((i: any) => i.contentDetails?.videoId).filter(Boolean);
  if (!ids.length) return [];
  const v = await ytGet('videos', { part: 'snippet,statistics,contentDetails', id: ids.join(',') });
  return (v.items || []).map((it: any) => ({
    youtube_video_id: it.id,
    title: it.snippet?.title ?? '',
    description: it.snippet?.description ?? '',
    tags: it.snippet?.tags ?? [],
    published_at: it.snippet?.publishedAt ?? null,
    duration_iso: it.contentDetails?.duration ?? null,
    view_count: Number(it.statistics?.viewCount ?? 0),
    like_count: Number(it.statistics?.likeCount ?? 0),
    comment_count: Number(it.statistics?.commentCount ?? 0),
    thumbnail_url: it.snippet?.thumbnails?.medium?.url ?? null,
  }));
}

function iso8601ToSeconds(iso: string | null): number | null {
  if (!iso) return null;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
}

// Deterministic upload cadence from publish dates — no LLM needed.
function computeCadence(dates: string[]): string {
  const ts = dates.map((d) => Date.parse(d)).filter((n) => !isNaN(n)).sort((a, b) => b - a).slice(0, 20);
  if (ts.length < 2) return 'Not enough data';
  let gaps = 0;
  for (let i = 1; i < ts.length; i++) gaps += (ts[i - 1] - ts[i]) / 86400000;
  const avg = gaps / (ts.length - 1);
  if (avg <= 1.5) return 'Daily';
  if (avg <= 4) return 'A few times a week';
  if (avg <= 9) return 'Weekly';
  if (avg <= 18) return 'Every couple of weeks';
  if (avg <= 38) return 'Monthly';
  return 'Occasionally';
}

const PERSONA_SCHEMA = {
  type: 'object',
  properties: {
    tone: { type: 'string', description: 'One sentence describing the creator\'s voice/tone.' },
    signature_phrases: { type: 'array', items: { type: 'string' }, description: '2-5 recurring phrases or verbal tics.' },
    formats: { type: 'array', items: { type: 'string' }, description: '3-5 video format types they make.' },
    audience: { type: 'string', description: 'Who watches them, one short phrase.' },
    niche: { type: 'array', items: { type: 'string' }, description: '2-4 topic areas / niche tags.' },
    summary: { type: 'string', description: '2-3 sentence summary of their Creator DNA.' },
    system_prompt: {
      type: 'string',
      description: 'A reusable system prompt instructing an AI to write in this creator\'s voice (tone, structure, sign-offs).',
    },
  },
  required: ['tone', 'signature_phrases', 'formats', 'audience', 'niche', 'summary', 'system_prompt'],
};

async function derivePersona(channel: any, videos: any[]): Promise<any> {
  const top = [...videos].sort((a, b) => b.view_count - a.view_count).slice(0, MAX_VIDEOS_FOR_PERSONA);
  const lines = top.map((v) =>
    `- "${v.title}" (${v.view_count} views)${v.tags?.length ? ` [tags: ${v.tags.slice(0, 6).join(', ')}]` : ''}\n  ${(v.description || '').replace(/\s+/g, ' ').slice(0, 200)}`,
  );
  const prompt =
    `You are analyzing a YouTube creator to extract their "Creator DNA".\n\n` +
    `Channel: ${channel.snippet?.title}\n` +
    `About: ${(channel.snippet?.description || '').slice(0, 500)}\n` +
    `Subscribers: ${channel.statistics?.subscriberCount} · Videos: ${channel.statistics?.videoCount}\n\n` +
    `Their top videos:\n${lines.join('\n')}\n\n` +
    `From this, extract the creator's persona. Be specific and grounded in the evidence above.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          thinkingConfig: { thinkingBudget: 0 },
          responseMimeType: 'application/json',
          responseSchema: PERSONA_SCHEMA,
        },
      }),
    },
  );
  const body = await res.json();
  if (!res.ok) throw new Error(`Gemini: ${body?.error?.message || res.status}`);
  const text = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no content');
  return JSON.parse(text);
}

// ---- handler --------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  // Identify the calling user from their JWT.
  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: 'Not authenticated' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY);

  let personaRowId: string | null = null;
  try {
    const { handle: rawHandle } = await req.json();
    if (!rawHandle) return json({ error: 'handle is required' }, 400);
    const handle = normalizeHandle(rawHandle);

    // 1) Resolve channel + 2) fetch videos
    const channel = await resolveChannel(handle);
    const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
    const videos = uploads ? await fetchVideos(uploads) : [];

    // 3) Upsert the canonical channel row
    const { data: chRow, error: chErr } = await admin
      .from('channels')
      .upsert(
        {
          youtube_channel_id: channel.id,
          handle,
          title: channel.snippet?.title ?? null,
          description: channel.snippet?.description ?? null,
          thumbnail_url: channel.snippet?.thumbnails?.medium?.url ?? null,
          subscriber_count: Number(channel.statistics?.subscriberCount ?? 0),
          video_count: Number(channel.statistics?.videoCount ?? 0),
          view_count: Number(channel.statistics?.viewCount ?? 0),
          country: channel.snippet?.country ?? null,
          published_at: channel.snippet?.publishedAt ?? null,
          raw: channel,
          fetched_at: new Date().toISOString(),
        },
        { onConflict: 'youtube_channel_id' },
      )
      .select('id')
      .single();
    if (chErr) throw chErr;
    const channelId = chRow.id;

    // Upsert videos
    if (videos.length) {
      await admin.from('videos').upsert(
        videos.map((v) => ({
          channel_id: channelId,
          youtube_video_id: v.youtube_video_id,
          title: v.title,
          description: v.description,
          tags: v.tags,
          published_at: v.published_at,
          duration_seconds: iso8601ToSeconds(v.duration_iso),
          view_count: v.view_count,
          like_count: v.like_count,
          comment_count: v.comment_count,
          thumbnail_url: v.thumbnail_url,
        })),
        { onConflict: 'youtube_video_id' },
      );
    }

    // Link the user to this channel (analyzed, not yet owner)
    await admin.from('user_channels').upsert(
      { user_id: user.id, channel_id: channelId, role: 'analyzed', is_primary: true },
      { onConflict: 'user_id,channel_id' },
    );

    // Create the persona row in "building" state
    const { data: pRow } = await admin
      .from('personas')
      .insert({ user_id: user.id, channel_id: channelId, status: 'building', source: 'channel' })
      .select('id')
      .single();
    personaRowId = pRow?.id ?? null;

    // 4) Gemini persona (single call) + deterministic cadence
    const persona = await derivePersona(channel, videos);
    const cadence = computeCadence(videos.map((v) => v.published_at).filter(Boolean));

    // 5) Finalize the persona row
    const { data: finalPersona } = await admin
      .from('personas')
      .update({
        status: 'ready',
        tone: persona.tone,
        signature_phrases: persona.signature_phrases,
        formats: persona.formats,
        audience: persona.audience,
        niche: persona.niche,
        cadence,
        summary: persona.summary,
        system_prompt: persona.system_prompt,
      })
      .eq('id', personaRowId)
      .select('*')
      .single();

    // Top videos to surface in the UI ("here's what we found")
    const topVideos = [...videos]
      .sort((a, b) => b.view_count - a.view_count)
      .slice(0, 5)
      .map((v) => ({ title: v.title, views: v.view_count, thumbnail: v.thumbnail_url }));

    return json({
      channel: {
        id: channelId,
        title: channel.snippet?.title,
        handle,
        thumbnail: channel.snippet?.thumbnails?.medium?.url ?? null,
        subscribers: Number(channel.statistics?.subscriberCount ?? 0),
        videoCount: Number(channel.statistics?.videoCount ?? 0),
        analyzedVideos: videos.length,
      },
      persona: finalPersona,
      cadence,
      topVideos,
    });
  } catch (e) {
    if (personaRowId) await admin.from('personas').update({ status: 'failed' }).eq('id', personaRowId);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
