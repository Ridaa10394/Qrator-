// On-device caption fetching (no OAuth, free). Runs on the phone — a residential IP, which
// YouTube does NOT block — so it must NOT run in an Edge Function (datacenter IPs get blocked).
// Web can't fetch captions (YouTube CORS) → returns [] there; the DNA pipeline treats
// transcripts as best-effort enrichment and still works metadata-only.
import { Platform } from 'react-native';
import { YoutubeTranscript } from 'youtube-transcript';

export interface Caption {
  youtube_video_id: string;
  transcript: string;
}

const CONCURRENCY = 3;
const PER_VIDEO_TIMEOUT_MS = 6000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}

async function fetchOne(videoId: string): Promise<Caption | null> {
  try {
    const segs: any[] = await withTimeout(YoutubeTranscript.fetchTranscript(videoId), PER_VIDEO_TIMEOUT_MS);
    const transcript = (segs || []).map((s) => s.text).join(' ').replace(/\s+/g, ' ').trim();
    return transcript ? { youtube_video_id: videoId, transcript } : null;
  } catch {
    return null; // no captions / blocked / timeout — omit this video, never throw
  }
}

// Fetch captions for the given video ids. Never throws; videos without captions are omitted.
// onProgress(done, total) drives the BuildingScreen progress.
export async function fetchCaptions(
  videoIds: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<Caption[]> {
  if (Platform.OS === 'web' || videoIds.length === 0) {
    onProgress?.(videoIds.length, videoIds.length);
    return [];
  }

  const out: Caption[] = [];
  let done = 0;
  const queue = [...videoIds];

  async function worker() {
    while (queue.length) {
      const id = queue.shift()!;
      const c = await fetchOne(id);
      if (c) out.push(c);
      done++;
      onProgress?.(done, videoIds.length);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, videoIds.length) }, worker));
  return out;
}
