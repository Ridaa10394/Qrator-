// trends — the live "what should I make next" scout that replaced Growth Coach.
// Flow: { personaId }
//   -> load the creator's persona DNA (niche / audience / formats)
//   -> derive search seeds, then gather REAL signals (all free, no extra keys):
//        • YouTube autocomplete + Google autocomplete  (keyless suggest endpoints)
//        • YouTube Data API search.list (order=viewCount, last 45 days) + videos.list for view counts
//   -> ONE gemini-3.1-flash-lite call (JSON responseSchema, dynamic thinking) synthesizes
//      ~6 on-brand, evidence-grounded content opportunities.
//   -> return { trends, niche }.  NOT persisted — this is a transient feed; saving happens
//      only when the user runs Generate from a trend.
// Deterministic pipeline (not an autonomous agent loop) so it's reliable for a live demo.
import { cors, json } from '../_shared/cors.ts';
import { callGemini } from '../_shared/gemini.ts';
import { adminClient, getUser } from '../_shared/supa.ts';
import { ytGet } from '../_shared/youtube.ts';

const obj = (properties: Record<string, unknown>, required: string[]) => ({ type: 'object', properties, required });
const strArr = { type: 'array', items: { type: 'string' } };

const TRENDS_SCHEMA = obj(
  {
    trends: {
      type: 'array',
      items: obj(
        {
          title: { type: 'string' },
          hook: { type: 'string' },
          why_now: { type: 'string' },
          format: { type: 'string' },
          search_terms: strArr,
          evidence: strArr,
          prompt_seed: { type: 'string' },
        },
        ['title', 'hook', 'why_now', 'format', 'search_terms', 'evidence', 'prompt_seed'],
      ),
    },
  },
  ['trends'],
);

// ---- free, keyless suggest endpoints (verified returning clean ["q",[...suggestions]] JSON) ----
async function autocomplete(q: string, source: 'yt' | 'web'): Promise<string[]> {
  const base = 'https://suggestqueries.google.com/complete/search';
  const url = source === 'yt'
    ? `${base}?client=firefox&ds=yt&q=${encodeURIComponent(q)}`
    : `${base}?client=firefox&q=${encodeURIComponent(q)}`;
  try {
    const res = await fetch(url);
    const parsed = JSON.parse(await res.text());
    return Array.isArray(parsed?.[1]) ? parsed[1].filter((x: unknown) => typeof x === 'string') as string[] : [];
  } catch {
    return [];
  }
}

function deriveSeeds(persona: any): string[] {
  const niche: string[] = [];
  const push = (arr: string[], v: unknown) => { if (typeof v === 'string' && v.trim()) arr.push(v.trim()); };
  (Array.isArray(persona?.niche) ? persona.niche : []).forEach((n: unknown) => push(niche, n));
  if (!niche.length) push(niche, persona?.traits?.niche);
  if (!niche.length && persona?.audience) push(niche, String(persona.audience).split(/[,.;]/)[0]);
  const formats: string[] = (Array.isArray(persona?.formats) ? persona.formats : []).filter((x: unknown) => typeof x === 'string');
  const seeds = [...niche];
  if (niche[0] && formats[0]) seeds.push(`${niche[0]} ${formats[0]}`);
  const uniq = [...new Set(seeds.map((s) => s.toLowerCase().trim()).filter(Boolean))];
  return (uniq.length ? uniq : ['youtube video ideas']).slice(0, 6);
}

const kViews = (n: number): string =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`
  : n >= 1000 ? `${Math.round(n / 1000)}K`
  : String(n);

function daysAgo(iso: string): string {
  if (!iso) return '';
  const d = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 86_400_000));
  if (d <= 0) return 'today';
  if (d === 1) return '1 day ago';
  if (d < 30) return `${d} days ago`;
  return `${Math.round(d / 30)} mo ago`;
}

// search.list (top ~4 seeds, last 45 days, by view count) + one videos.list for view counts.
async function trendingVideos(seeds: string[]): Promise<string[]> {
  const publishedAfter = new Date(Date.now() - 45 * 86_400_000).toISOString();
  const found: { id: string; title: string; channel: string }[] = [];
  const seen = new Set<string>();
  for (const seed of seeds.slice(0, 4)) {
    try {
      const r = await ytGet('search', {
        part: 'snippet', type: 'video', order: 'viewCount', publishedAfter,
        maxResults: '5', relevanceLanguage: 'en', q: seed,
      });
      for (const it of r.items || []) {
        const id = it.id?.videoId;
        if (id && !seen.has(id)) {
          seen.add(id);
          found.push({ id, title: it.snippet?.title ?? '', channel: it.snippet?.channelTitle ?? '' });
        }
      }
    } catch { /* quota / transient — skip this seed, degrade gracefully */ }
  }
  if (!found.length) return [];

  const stats: Record<string, { views: number; published: string }> = {};
  try {
    const v = await ytGet('videos', { part: 'statistics,snippet', id: found.map((f) => f.id).slice(0, 50).join(',') });
    for (const it of v.items || []) {
      stats[it.id] = { views: Number(it.statistics?.viewCount ?? 0), published: it.snippet?.publishedAt ?? '' };
    }
  } catch { /* fall back to titles without counts */ }

  return found
    .map((f) => ({ ...f, ...(stats[f.id] || { views: 0, published: '' }) }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 18)
    .map((f) => {
      const bits = [`"${f.title}" — ${f.channel}`];
      if (f.views) bits.push(`${kViews(f.views)} views`);
      const age = daysAgo(f.published);
      if (age) bits.push(age);
      return bits.join(' · ');
    });
}

function flatDna(p: any): string {
  if (!p) return 'No DNA on file — treat as a general creator; still ground every pick in the real signals below.';
  const t = p.traits || {};
  const parts: string[] = [];
  const niche = (Array.isArray(p.niche) && p.niche.length ? p.niche.join(', ') : t.niche) || null;
  if (niche) parts.push(`Niche: ${niche}`);
  if (p.audience || t.target_audience) parts.push(`Audience: ${p.audience || t.target_audience}`);
  if (p.tone || t.tone?.value) parts.push(`Tone: ${p.tone || t.tone?.value}`);
  const formats = Array.isArray(p.formats) && p.formats.length ? p.formats : (t.video_formats || []).map((f: any) => f.format);
  if (formats?.length) parts.push(`Proven formats: ${formats.join(', ')}`);
  if (p.signature_phrases?.length) parts.push(`Catchphrases: ${p.signature_phrases.join(' · ')}`);
  return parts.join('\n') || 'Limited DNA available.';
}

const HEAD =
  `You are a YouTube growth strategist for ONE specific creator. Using REAL current search demand and REAL recently-` +
  `trending videos in their niche (provided below), propose the strongest content opportunities THIS creator should make next.\n\n` +
  `RULES:\n` +
  `- Ground EVERY opportunity in the provided signals. Do NOT invent statistics, searches, or trends.\n` +
  `- Tailor to the creator's voice, niche, audience and proven formats (DNA below). Pick "format" from their formats when possible.\n` +
  `- "title": a click-worthy video title in THEIR titling style.\n` +
  `- "hook": one sentence on why a viewer clicks.\n` +
  `- "why_now": why it's timely, grounded in the search demand / recent videos.\n` +
  `- "search_terms": 2–4 of the REAL queries (verbatim from the lists below) that prove demand.\n` +
  `- "evidence": 1–2 of the REAL trending videos (verbatim-ish, e.g. "Title — Channel · 1.2M views") that prove momentum. ` +
  `If no trending videos were provided, return [] and lean on search demand.\n` +
  `- "prompt_seed": a short, ready-to-use topic line the creator can drop straight into a brainstorming tool.\n` +
  `Return EXACTLY 6 opportunities, strongest first. Output ONLY valid JSON matching the enforced schema — no commentary.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const admin = adminClient();

  try {
    const body = await req.json().catch(() => ({}));
    const personaId: string | null = body.personaId ?? null;

    let persona: any = null;
    if (personaId) {
      const { data: p } = await admin.from('personas').select('*').eq('id', personaId).maybeSingle();
      persona = p;
    }

    const seeds = deriveSeeds(persona);

    // Gather signals in parallel: autocomplete (YT + web) per seed, and trending videos.
    const [acLists, trending] = await Promise.all([
      Promise.all(seeds.flatMap((s) => [autocomplete(s, 'yt'), autocomplete(s, 'web')])),
      trendingVideos(seeds),
    ]);
    const queries = [...new Set(acLists.flat().map((q) => q.trim()).filter(Boolean))].slice(0, 60);

    const niche = (Array.isArray(persona?.niche) && persona.niche.length ? persona.niche.join(', ') : persona?.traits?.niche) || null;

    const blocks: string[] = [
      `CREATOR DNA:\n${flatDna(persona)}`,
      `REAL SEARCH DEMAND (what people are typing into YouTube & Google right now — pick from these for "search_terms"):\n${queries.length ? queries.map((q) => `- ${q}`).join('\n') : '(none returned)'}`,
      `TRENDING NOW (real recent high-view videos in this niche — pick from these for "evidence"):\n${trending.length ? trending.map((t) => `- ${t}`).join('\n') : '(none found — lean on search demand)'}`,
    ];
    const fullPrompt = `${HEAD}\n\n${blocks.join('\n\n')}`;

    // Dynamic thinking ON (quality) — this is the reasoning-heavy synthesis step.
    const out = await callGemini(fullPrompt, TRENDS_SCHEMA);
    const trends = Array.isArray(out?.trends) ? out.trends.slice(0, 6) : [];

    return json({ trends, niche, sources: { queries: queries.length, trending: trending.length } });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
