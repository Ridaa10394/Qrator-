// generate — the Brainstorm / Script / SEO generator.
// Flow: { personaId, kind, prompt, sourceContent?, history? }
//   -> load the creator's persona DNA + a few real transcript excerpts (voice exemplars)
//   -> build a feature-scoped prompt (adapted from the user's master Generation prompt)
//   -> ONE Gemini 2.5-flash call (JSON responseSchema)
//   -> persist to `items` (content stored Item-friendly) and return { item }.
// Exploits the large context window: full DNA JSON + transcript exemplars + chat history.
import { cors, json } from '../_shared/cors.ts';
import { callGemini } from '../_shared/gemini.ts';
import { adminClient, getUser } from '../_shared/supa.ts';

type Kind = 'idea' | 'script' | 'seo';

// ---- response schemas (Gemini JSON mode) ----
const strArr = { type: 'array', items: { type: 'string' } };
const obj = (properties: Record<string, unknown>, required: string[]) => ({ type: 'object', properties, required });

const IDEA_SCHEMA = obj(
  { ideas: { type: 'array', items: obj({ title: { type: 'string' }, angle: { type: 'string' }, why_now: { type: 'string' } }, ['title', 'angle', 'why_now']) } },
  ['ideas'],
);
const SCRIPT_SCHEMA = obj(
  {
    title: { type: 'string' },
    segments: {
      type: 'array',
      items: obj({ label: { type: 'string' }, say: { type: 'string' }, direction: { type: 'string', nullable: true } }, ['label', 'say']),
    },
  },
  ['title', 'segments'],
);
const SEO_SCHEMA = obj(
  {
    seoTitle: { type: 'string' },
    desc: { type: 'string' },
    tags: strArr,
    thumbnail: obj({ visual: { type: 'string' }, text_overlay: { type: 'string' } }, ['visual', 'text_overlay']),
  },
  ['seoTitle', 'desc', 'tags', 'thumbnail'],
);

const SCHEMA: Record<Kind, unknown> = { idea: IDEA_SCHEMA, script: SCRIPT_SCHEMA, seo: SEO_SCHEMA };

const excerpt = (t: string) => (t.length <= 800 ? t : `${t.slice(0, 800)} […]`);

const HEAD =
  `You are a content strategist and scriptwriter for ONE specific YouTube creator. Generate content that ` +
  `(a) sounds EXACTLY like this creator, (b) fits their niche and proven formats, and (c) addresses the requested topic. ` +
  `Match their tone, vocabulary, intro/outro, pacing and preferred formats from the DNA below, and use their ACTUAL ` +
  `catchphrases. Write nothing generic. Output ONLY valid JSON matching the enforced schema — no commentary.\n\n`;

const TASK: Record<Kind, string> = {
  idea:
    `TASK: Propose 5 strong video ideas for this creator. For each idea: "title" = a click-worthy video title written in THEIR ` +
    `titling style; "angle" = 1–2 sentences on the unique take or structure; "why_now" = why this resonates with their specific ` +
    `audience right now — ground it in their niche/audience, do NOT invent fake trends or statistics.`,
  script:
    `TASK: Write a complete, camera-ready video script as an ORDERED LIST OF SEGMENTS. Each segment has:\n` +
    `- "label": the section name ("Hook", "Intro", "Point 1 — …", "B-roll", "Outro / CTA", etc.)\n` +
    `- "say": the EXACT words the creator speaks, in their voice — this is read VERBATIM off a teleprompter, so write full ` +
    `spoken sentences, never notes or bullet fragments.\n` +
    `- "direction" (optional): a SHORT delivery or visual cue (tone, gesture, b-roll, on-screen text) — this is NOT spoken aloud.\n` +
    `Open with their signature hook/intro and close with their signature outro/CTA if the DNA shows them. Use their catchphrases ` +
    `naturally. Aim for 7–12 segments and a tight, watchable flow. Also return a short "title" for the video.`,
  seo:
    `TASK: Produce a YouTube SEO kit for this video/topic: "seoTitle" = an optimized, on-brand title; "desc" = a 2–4 sentence ` +
    `description in their voice (you may include a short "In this video:" line); "tags" = 6–8 hashtags, each starting with # and ` +
    `no spaces; "thumbnail" = a concept with "visual" (composition / what's shown) and "text_overlay" (the few punchy words on the thumbnail).`,
};

function flatDna(p: any): string {
  if (!p) return 'No DNA on file — write as a clear, engaging YouTube creator with a consistent voice.';
  const parts: string[] = [];
  if (p.tone) parts.push(`Tone: ${p.tone}`);
  if (p.niche?.length) parts.push(`Niche: ${p.niche.join(', ')}`);
  if (p.audience) parts.push(`Audience: ${p.audience}`);
  if (p.signature_phrases?.length) parts.push(`Catchphrases: ${p.signature_phrases.join(' · ')}`);
  if (p.formats?.length) parts.push(`Best formats: ${p.formats.join(', ')}`);
  if (p.cadence) parts.push(`Cadence: ${p.cadence}`);
  if (p.system_prompt) parts.push(`Voice notes: ${p.system_prompt}`);
  return parts.join('\n') || 'No detailed DNA available.';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const admin = adminClient();

  try {
    const body = await req.json();
    const kind: Kind = body.kind;
    const prompt: string = (body.prompt ?? '').toString();
    const personaId: string | null = body.personaId ?? null;
    const sourceContent: string | null = body.sourceContent ?? null;
    const sourceItemId: string | null = body.sourceItemId ?? null;
    const history: { role: string; text: string }[] = Array.isArray(body.history) ? body.history.slice(-8) : [];
    if (!kind || !SCHEMA[kind]) return json({ error: 'valid kind required' }, 400);

    // Load persona DNA + real transcript exemplars (best-effort).
    let persona: any = null;
    let exemplars = '';
    if (personaId) {
      const { data: p } = await admin.from('personas').select('*').eq('id', personaId).maybeSingle();
      persona = p;
      if (p?.channel_id) {
        const { data: vids } = await admin
          .from('videos')
          .select('title,transcript,view_count')
          .eq('channel_id', p.channel_id)
          .not('transcript', 'is', null)
          .order('view_count', { ascending: false })
          .limit(3);
        exemplars = (vids ?? [])
          .filter((v: any) => v.transcript)
          .map((v: any) => `• "${v.title}": ${excerpt(String(v.transcript).replace(/\s+/g, ' '))}`)
          .join('\n');
      }
    }

    const dna = persona?.traits && Object.keys(persona.traits).length ? JSON.stringify(persona.traits, null, 2) : flatDna(persona);

    const blocks: string[] = [`CREATOR DNA (match this voice precisely):\n${dna}`];
    if (exemplars) blocks.push(`HOW THEY ACTUALLY TALK (real transcript excerpts — mimic the cadence/phrasing, do NOT quote verbatim):\n${exemplars}`);
    if (history.length) blocks.push(`CONVERSATION SO FAR (continue naturally; do not repeat earlier outputs):\n${history.map((h) => `${h.role === 'user' ? 'User' : 'You'}: ${h.text}`).join('\n')}`);
    if (sourceContent) blocks.push(`IMPORTED SOURCE the user attached — base the output on this:\n${sourceContent}`);
    blocks.push(`REQUESTED TOPIC (may be brief or empty — if empty, pick a strong on-brand topic):\n${prompt || '(none given)'}`);

    const fullPrompt = `${HEAD}${TASK[kind]}\n\n${blocks.join('\n\n')}`;

    // Script gets dynamic thinking (quality); idea/seo run fast.
    const out = await callGemini(fullPrompt, SCHEMA[kind], kind === 'script' ? {} : { thinkingBudget: 0 });

    // Normalize -> Item-friendly content + a title.
    let content: Record<string, unknown>;
    let title: string;
    if (kind === 'idea') {
      content = { title: prompt ? `Ideas: ${prompt}` : 'Video ideas', ideas: out.ideas ?? [] };
      title = (content.title as string);
    } else if (kind === 'script') {
      title = out.title || prompt || 'Script';
      content = { title, segments: out.segments ?? [] };
    } else {
      title = out.seoTitle || prompt || 'SEO kit';
      content = { seoTitle: out.seoTitle, desc: out.desc, tags: out.tags ?? [], thumbnail: out.thumbnail ?? null };
    }

    const { data: item, error: insErr } = await admin
      .from('items')
      .insert({
        user_id: user.id,
        persona_id: personaId,
        channel_id: persona?.channel_id ?? null,
        kind,
        title,
        content,
        source_prompt: prompt || null,
        source_item_id: sourceItemId,
        is_saved: false,
      })
      .select('*')
      .single();
    if (insErr) throw new Error(insErr.message);

    return json({ item });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
