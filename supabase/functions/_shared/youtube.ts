// YouTube Data API helpers (official API — not IP-blocked, key stays server-side).
const YT_KEY = Deno.env.get('YOUTUBE_API_KEY')!;
const YT = 'https://www.googleapis.com/youtube/v3';

export interface VideoMeta {
  youtube_video_id: string;
  title: string;
  description: string;
  tags: string[];
  published_at: string | null;
  duration_iso: string | null;
  view_count: number;
  like_count: number;
  comment_count: number;
  thumbnail_url: string | null;
}

// Accept "@handle", "handle", or a full YouTube URL; return a clean "@handle".
export function normalizeHandle(input: string): string {
  let h = (input || '').trim();
  if (h.includes('youtube.com') || h.includes('youtu.be')) {
    const m = h.match(/@([A-Za-z0-9._-]+)/) || h.match(/\/(?:c|user|channel)\/([A-Za-z0-9._-]+)/);
    if (m) h = m[1];
  }
  return '@' + h.replace(/^@/, '');
}

export async function ytGet(path: string, params: Record<string, string>): Promise<any> {
  const url = new URL(`${YT}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set('key', YT_KEY);
  const res = await fetch(url.toString());
  const body = await res.json();
  if (!res.ok) throw new Error(`YouTube ${path}: ${body?.error?.message || res.status}`);
  return body;
}

export async function resolveChannel(handle: string): Promise<any> {
  const part = 'snippet,statistics,contentDetails';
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

export async function fetchVideos(uploadsPlaylistId: string): Promise<VideoMeta[]> {
  const pl = await ytGet('playlistItems', { part: 'snippet,contentDetails', playlistId: uploadsPlaylistId, maxResults: '50' });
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

export function iso8601ToSeconds(iso: string | null): number | null {
  if (!iso) return null;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
}

// Deterministic upload cadence from publish dates — no LLM needed.
export function computeCadence(dates: string[]): string {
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
