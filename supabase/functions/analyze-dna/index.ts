// analyze-dna: receive device-fetched transcripts, combine with stored video metadata,
// run the evidence-based Creator DNA prompt on Gemini, and persist the result.
// MUST work with transcripts:[] (metadata-only) — captions are best-effort enrichment.
import { cors, json } from '../_shared/cors.ts';
import { computeCadence } from '../_shared/youtube.ts';
import { callGemini } from '../_shared/gemini.ts';
import { adminClient, getUser } from '../_shared/supa.ts';

const MAX_VIDEOS = 25;

// Gemini responseSchema (intro/outro nullable + not required, per the prompt's "set to null" rule).
const obj = (props: Record<string, unknown>, req: string[]) => ({ type: 'object', properties: props, required: req });
const strArr = { type: 'array', items: { type: 'string' } };
const evidenced = (key: string) => ({ type: 'array', items: obj({ [key]: { type: 'string' }, evidence: strArr }, [key, 'evidence']) });
const DNA_SCHEMA = obj(
  {
    niche: { type: 'string' },
    target_audience: { type: 'string' },
    tone: obj({ value: { type: 'string' }, evidence: strArr }, ['value', 'evidence']),
    catchphrases: evidenced('phrase'),
    intro_style: { type: 'object', nullable: true, properties: { pattern: { type: 'string' }, evidence: strArr }, required: ['pattern', 'evidence'] },
    outro_style: { type: 'object', nullable: true, properties: { pattern: { type: 'string' }, evidence: strArr }, required: ['pattern', 'evidence'] },
    signature_vocabulary: obj({ words: strArr, evidence: strArr }, ['words', 'evidence']),
    video_formats: evidenced('format'),
    title_patterns: obj({ observations: strArr, examples: strArr }, ['observations', 'examples']),
  },
  ['niche', 'target_audience', 'tone', 'catchphrases', 'signature_vocabulary', 'video_formats', 'title_patterns'],
);

const PROMPT_HEAD = `You are a YouTube content strategist. Your job is to analyze a creator's
existing videos and produce a structured "Creator DNA" profile that captures
their reusable style — so it can later be used to generate new content that
sounds exactly like them.

RULES:
1. Base every claim ONLY on the data provided. Do not invent traits.
2. For each trait, include an "evidence" array quoting or paraphrasing the
   specific data that supports it. No evidence = do not make the claim.
3. If there isn't enough data to fill a field confidently, set it to null.
   Never guess.
4. Capture observable patterns (what they repeatedly do), not one-off moments.
5. Output ONLY valid JSON matching the schema.

CREATOR DATA:
`;

const excerpt = (t: string) => (t.length <= 1800 ? t : `${t.slice(0, 1200)} […] ${t.slice(-600)}`);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const admin = adminClient();

  let personaId: string | null = null;
  try {
    const body = await req.json();
    personaId = body.personaId ?? null;
    const channelId: string = body.channelId;
    const transcripts: { youtube_video_id: string; transcript: string }[] = body.transcripts ?? [];
    if (!personaId || !channelId) return json({ error: 'personaId and channelId are required' }, 400);

    // Load stored video metadata for this channel.
    const { data: vids } = await admin
      .from('videos')
      .select('youtube_video_id,title,description,tags,view_count,published_at')
      .eq('channel_id', channelId);
    const videos = vids ?? [];

    // Persist device-supplied transcripts (admin client bypasses RLS).
    const tmap = new Map(transcripts.filter((t) => t?.transcript).map((t) => [t.youtube_video_id, t.transcript]));
    for (const [vid, text] of tmap) {
      await admin.from('videos').update({ transcript: text, transcript_source: 'caption' }).eq('youtube_video_id', vid);
    }

    // Build the prompt data block: top videos by views, transcript excerpt if we have one, else description.
    const top = [...videos].sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0)).slice(0, MAX_VIDEOS);
    const lines = top.map((v) => {
      const tx = tmap.get(v.youtube_video_id);
      const head = `### "${v.title}" (${v.view_count ?? 0} views)${v.tags?.length ? ` [tags: ${v.tags.slice(0, 6).join(', ')}]` : ''}`;
      if (tx) return `${head}\nTRANSCRIPT: ${excerpt(tx)}`;
      if (v.description) return `${head}\nDESCRIPTION: ${String(v.description).replace(/\s+/g, ' ').slice(0, 200)}`;
      return head;
    });
    const prompt = `${PROMPT_HEAD}${lines.join('\n\n')}`;

    // Gemini with dynamic thinking ON (evidence-grounded extraction benefits from reasoning).
    const dna = await callGemini(prompt, DNA_SCHEMA);
    const cadence = computeCadence(videos.map((v) => v.published_at).filter(Boolean) as string[]);

    // Persist: full rich JSON in traits jsonb + flatten headline values into existing columns.
    const { data: finalPersona, error: upErr } = await admin
      .from('personas')
      .update({
        status: 'ready',
        traits: dna,
        tone: dna.tone?.value ?? null,
        signature_phrases: (dna.catchphrases ?? []).map((c: { phrase: string }) => c.phrase),
        formats: (dna.video_formats ?? []).map((f: { format: string }) => f.format),
        audience: dna.target_audience ?? null,
        niche: dna.niche ? [dna.niche] : [],
        cadence,
      })
      .eq('id', personaId)
      .select('*')
      .single();
    if (upErr) throw upErr;

    return json({ persona: finalPersona, dna, cadence, transcriptsUsed: tmap.size });
  } catch (e) {
    if (personaId) await admin.from('personas').update({ status: 'failed' }).eq('id', personaId);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
