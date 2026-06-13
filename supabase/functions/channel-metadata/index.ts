// channel-metadata: resolve a handle via the YouTube Data API, persist channel + videos,
// create a persona row in 'building' state, and return the top videos for the DEVICE to
// fetch captions for. No Gemini here. (Captions are fetched on-device, then posted to analyze-dna.)
import { cors, json } from '../_shared/cors.ts';
import { normalizeHandle, resolveChannel, fetchVideos, iso8601ToSeconds } from '../_shared/youtube.ts';
import { adminClient, getUser } from '../_shared/supa.ts';

const CAPTION_TARGET_COUNT = 12; // top-N videos (by views) the device should caption

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const admin = adminClient();

  try {
    const { handle: rawHandle } = await req.json();
    if (!rawHandle) return json({ error: 'handle is required' }, 400);
    const handle = normalizeHandle(rawHandle);

    const channel = await resolveChannel(handle);
    const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
    const videos = uploads ? await fetchVideos(uploads) : [];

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

    if (videos.length) {
      const { error: vErr } = await admin.from('videos').upsert(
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
      if (vErr) throw vErr;
    }

    await admin
      .from('user_channels')
      .upsert(
        { user_id: user.id, channel_id: channelId, role: 'analyzed', is_primary: true },
        { onConflict: 'user_id,channel_id' },
      );

    const { data: pRow, error: pErr } = await admin
      .from('personas')
      .insert({ user_id: user.id, channel_id: channelId, status: 'building', source: 'channel' })
      .select('id')
      .single();
    if (pErr) throw pErr;

    const topVideos = [...videos]
      .sort((a, b) => b.view_count - a.view_count)
      .slice(0, CAPTION_TARGET_COUNT)
      .map((v) => ({ youtube_video_id: v.youtube_video_id, title: v.title, view_count: v.view_count }));

    return json({
      personaId: pRow.id,
      channelId,
      channel: {
        title: channel.snippet?.title,
        handle,
        thumbnail: channel.snippet?.thumbnails?.medium?.url ?? null,
        subscribers: Number(channel.statistics?.subscriberCount ?? 0),
        videoCount: Number(channel.statistics?.videoCount ?? 0),
        analyzedVideos: videos.length,
      },
      videos: topVideos,
    });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
