// Content, icon paths, and generation logic ported from the prototype's <script>.
import { palette } from './theme';

export type Kind = 'idea' | 'script' | 'seo';
export type Feature = 'idea' | 'script' | 'seo' | 'teleprompter';

// A single beat of a camera-ready script. `say` is read verbatim off the teleprompter;
// `direction` is a delivery/visual cue and is NOT spoken aloud.
export interface ScriptSegment {
  label: string;
  say: string;
  direction?: string;
}

// A richer brainstorm idea (the Generation prompt's idea shape).
export interface IdeaCard {
  title: string;
  angle: string;
  why_now?: string;
}

export interface ThumbnailConcept {
  visual: string;
  text_overlay: string;
}

export interface Item {
  id: string;
  kind: Kind;
  title: string;
  meta: string;
  // idea
  ideaCards?: IdeaCard[]; // rich ideas (title/angle/why_now)
  ideas?: string[]; // legacy flat ideas (SEED items / offline)
  // script
  segments?: ScriptSegment[]; // timestamped, camera-ready script
  hook?: string; // legacy script fields (SEED items / back-compat)
  intro?: string;
  points?: string[];
  cta?: string;
  // seo
  seoTitle?: string;
  desc?: string;
  tags?: string[];
  thumbnail?: ThumbnailConcept;
}

// SVG path data (24x24 viewBox) — matches the design icons.
export const ICON = {
  idea: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2 1 2.1h5c.1-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
  script: 'M7 3h8l3 3v15H7zM14 3v4h4M9.5 12h6M9.5 16h4',
  seo: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-3.6-3.6',
  tele: 'M3 5h18v12H3zM8 21h8M12 17v4',
};

export const featMeta: Record<
  Feature,
  { name: string; sub: string; icon: string; iconColor: string; iconBg: string }
> = {
  idea: { name: 'Brainstorm', sub: 'Video ideas in your voice', icon: ICON.idea, iconColor: '#25344F', iconBg: '#E7ECF1' },
  script: { name: 'Script', sub: 'Hook to CTA, in your tone', icon: ICON.script, iconColor: '#6F4D38', iconBg: '#EFE6DA' },
  seo: { name: 'SEO Kit', sub: 'Titles, tags & description', icon: ICON.seo, iconColor: '#617891', iconBg: '#E7ECF1' },
  teleprompter: { name: 'Teleprompter', sub: 'Read your script on camera', icon: ICON.tele, iconColor: '#632024', iconBg: '#F0E2E2' },
};

export const featOrder: Feature[] = ['idea', 'script', 'seo', 'teleprompter'];

export function kindMeta(kind: Kind) {
  return {
    idea: { label: 'Idea', color: ['#25344F', '#46597A'], kindBg: '#E7ECF1', kindColor: '#25344F' },
    script: { label: 'Script', color: ['#6F4D38', '#9A6A4B'], kindBg: '#EFE6DA', kindColor: '#6F4D38' },
    seo: { label: 'SEO', color: ['#617891', '#86A0BB'], kindBg: '#E7ECF1', kindColor: '#617891' },
  }[kind];
}

export const connectPerks = [
  'Learns your tone & signature phrases',
  'Maps your best-performing formats',
  'Nothing is posted without you',
];

// ---- Creator DNA (output of the analyze-dna Edge Function) ----
export interface CreatorDNA {
  niche: string | null;
  target_audience: string | null;
  tone: { value: string; evidence: string[] } | null;
  catchphrases: { phrase: string; evidence: string[] }[];
  intro_style: { pattern: string; evidence: string[] } | null;
  outro_style: { pattern: string; evidence: string[] } | null;
  signature_vocabulary: { words: string[]; evidence: string[] } | null;
  video_formats: { format: string; evidence: string[] }[];
  title_patterns: { observations: string[]; examples: string[] } | null;
}

export interface ChannelInfo {
  title: string;
  handle: string;
  thumbnail: string | null;
  subscribers: number;
  videoCount: number;
  analyzedVideos: number;
}

export interface DnaTrait { label: string; value: string; dot: string }

// Map the analyzed DNA into the {label,value,dot} cards the Profile screen renders.
export function dnaToTraits(dna: CreatorDNA | null, cadence?: string | null): DnaTrait[] {
  if (!dna) return [];
  const out: DnaTrait[] = [];
  if (dna.tone?.value) out.push({ label: 'Tone', value: dna.tone.value, dot: '#25344F' });
  if (dna.catchphrases?.length)
    out.push({ label: 'Signature phrases', value: dna.catchphrases.map((c) => `“${c.phrase}”`).join(' · '), dot: '#632024' });
  if (dna.video_formats?.length)
    out.push({ label: 'Best formats', value: dna.video_formats.map((f) => f.format).join(' · '), dot: '#6F4D38' });
  if (dna.target_audience) out.push({ label: 'Audience', value: dna.target_audience, dot: '#617891' });
  if (cadence) out.push({ label: 'Upload rhythm', value: cadence, dot: '#9A6A4B' });
  return out;
}

// Map the DNA into the 3 {label,value} facts the Welcome screen renders.
export function dnaToWelcomeFacts(dna: CreatorDNA | null): { label: string; value: string }[] {
  if (!dna) return [];
  const out: { label: string; value: string }[] = [];
  if (dna.tone?.value) out.push({ label: 'Voice', value: dna.tone.value });
  if (dna.video_formats?.length)
    out.push({ label: 'Best formats', value: dna.video_formats.slice(0, 2).map((f) => f.format).join(', ') });
  if (dna.niche) out.push({ label: 'Niche', value: dna.niche });
  return out;
}

// ---- editable DNA (the 5 human-readable fields shown on Profile) ----
export interface DnaDraft { tone: string; phrases: string; formats: string; audience: string; rhythm: string }

export function dnaToDraft(dna: CreatorDNA | null, cadence?: string | null): DnaDraft {
  return {
    tone: dna?.tone?.value || '',
    phrases: (dna?.catchphrases || []).map((c) => c.phrase).join(' · '),
    formats: (dna?.video_formats || []).map((f) => f.format).join(' · '),
    audience: dna?.target_audience || '',
    rhythm: cadence || '',
  };
}

const splitList = (s: string) => s.split(/[·\n,]/).map((x) => x.trim()).filter(Boolean);

// Merge the edited fields back into a CreatorDNA, preserving evidence/other fields from the base.
export function draftToDna(draft: DnaDraft, base: CreatorDNA | null): CreatorDNA {
  return {
    niche: base?.niche ?? null,
    target_audience: draft.audience.trim() || null,
    tone: draft.tone.trim() ? { value: draft.tone.trim(), evidence: base?.tone?.evidence || [] } : base?.tone ?? null,
    catchphrases: splitList(draft.phrases).map((phrase) => ({ phrase, evidence: [] })),
    intro_style: base?.intro_style ?? null,
    outro_style: base?.outro_style ?? null,
    signature_vocabulary: base?.signature_vocabulary ?? null,
    video_formats: splitList(draft.formats).map((format) => ({ format, evidence: [] })),
    title_patterns: base?.title_patterns ?? null,
  };
}

export const coachFeed = [
  { icon: 'M4 19V5M4 19h16M8 16l3.5-4 3 2.5L20 8', iconColor: '#6F4D38', iconBg: '#EFE6DA', title: 'Tutorials beat reviews by 30%', body: "Lean into how-to formats this month — they're your strongest.", time: '2h' },
  { icon: 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z', iconColor: '#25344F', iconBg: '#E7ECF1', title: 'Post between 6–8 PM', body: 'Your last 9 uploads in this window got 2.1× first-hour views.', time: 'Today' },
  { icon: 'M6 7l1 13h10l1-13M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2', iconColor: '#632024', iconBg: '#F0E2E2', title: 'Tighten your cold open', body: 'Hooks under 8 seconds keep 22% more viewers watching.', time: 'Yesterday' },
  { icon: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5L12 3Z', iconColor: '#9A6A4B', iconBg: '#EFE6DA', title: '1 upload from a 3-week streak', body: 'Consistency compounds — keep the momentum going.', time: '2d' },
];

export function buildSteps(userType: 'new' | 'established') {
  return userType === 'new'
    ? ['Setting your starter tone', 'Sketching formats to try', 'Drafting your audience', 'Shaping your signature voice', 'Finishing your starter DNA']
    : ['Reading your channel', 'Fetching captions on-device', 'Distilling your Creator DNA'];
}

// Real, data-driven labels for the established-creator build screen. Each entry maps 1:1 to a
// real pipeline phase (channel-metadata → on-device captions → analyze-dna), with live numbers
// pulled from state — no hardcoded counts.
export function buildingSteps(args: {
  userType: 'new' | 'established';
  channelTitle?: string | null;
  capDone?: number;
  capTotal?: number;
}): string[] {
  if (args.userType === 'new') return buildSteps('new');
  const total = args.capTotal || 0;
  const done = args.capDone || 0;
  return [
    args.channelTitle ? `Reading ${args.channelTitle}` : 'Reading your channel',
    total ? `Fetching captions · ${done}/${total}` : 'Fetching captions on-device',
    'Distilling your Creator DNA',
  ];
}

export function greeting(f: Feature) {
  return ({
    idea: "Hey! Tell me what your channel's been about lately and I'll pitch video ideas in your voice. Type it, tap +, or use the mic.",
    script: "What's the video? Give me a topic or angle — or import an idea with + — and I'll write a full script in your tone.",
    seo: "Drop your video topic, or import a script with +, and I'll generate a title, description and hashtags for your audience.",
  } as Record<string, string>)[f];
}

// ---- script timing (timestamps computed deterministically from word count) ----
const WPM = 140; // average spoken pace

export interface SegmentView extends ScriptSegment {
  startSec: number;
  ts: string; // "m:ss"
}

const words = (t?: string) => (t || '').trim().split(/\s+/).filter(Boolean).length;

// Resolve an item's script into segments — synthesizing them from legacy hook/intro/points/cta
// so older scripts (SEED `s1`, pre-migration rows) still render in the new card/prompter.
export function segmentsOf(it: Item): ScriptSegment[] {
  if (it.segments?.length) return it.segments;
  const segs: ScriptSegment[] = [];
  if (it.hook) segs.push({ label: 'Hook', say: it.hook });
  if (it.intro) segs.push({ label: 'Intro', say: it.intro });
  (it.points || []).forEach((p, i) => segs.push({ label: `Point ${i + 1}`, say: p }));
  if (it.cta) segs.push({ label: 'Call to action', say: it.cta });
  return segs;
}

export function formatTs(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Segments with a running start-timestamp (estimated from cumulative spoken words).
export function scriptSegmentsView(it: Item): SegmentView[] {
  let acc = 0;
  return segmentsOf(it).map((sg) => {
    const startSec = acc;
    acc += Math.max(2, Math.round((words(sg.say) / WPM) * 60));
    return { ...sg, startSec, ts: formatTs(startSec) };
  });
}

export function estDuration(it: Item): number {
  return Math.round((segmentsOf(it).reduce((n, sg) => n + words(sg.say), 0) / WPM) * 60);
}

export function scriptText(it: Item): string[] {
  return segmentsOf(it).map((sg) => sg.say);
}

export function wordCount(it: Item) {
  return scriptText(it).join(' ').split(/\s+/).filter(Boolean).length;
}

// ---- Supabase `items` row <-> Item mappers ----
// Generated content is stored Item-friendly in `content` jsonb, so mapping stays trivial.
export function rowToItem(row: any): Item {
  const c = row?.content || {};
  const base: Item = {
    id: row.id,
    kind: row.kind,
    title: row.title || c.title || c.seoTitle || 'Untitled',
    meta: 'Saved',
  };
  if (row.kind === 'idea') base.ideaCards = c.ideas || c.ideaCards || [];
  if (row.kind === 'script') base.segments = c.segments || [];
  if (row.kind === 'seo') {
    base.seoTitle = c.seoTitle || row.title;
    base.desc = c.desc;
    base.tags = c.tags || [];
    base.thumbnail = c.thumbnail;
  }
  return base;
}

export function itemToContent(it: Item): Record<string, unknown> {
  if (it.kind === 'idea') return { title: it.title, ideas: it.ideaCards || (it.ideas || []).map((t) => ({ title: t, angle: '', why_now: '' })) };
  if (it.kind === 'script') return { title: it.title, segments: segmentsOf(it) };
  return { seoTitle: it.seoTitle || it.title, desc: it.desc || '', tags: it.tags || [], thumbnail: it.thumbnail || null };
}

// A compact text rendering of an item, used when it's imported as the source for another feature.
export function itemToSourceText(it: Item): string {
  if (it.kind === 'idea') return `Ideas: ${(it.ideaCards || []).map((c) => c.title).join('; ') || (it.ideas || []).join('; ')}`;
  if (it.kind === 'script') return `Script "${it.title}":\n${scriptText(it).join(' ')}`;
  return `SEO "${it.seoTitle || it.title}": ${it.desc || ''}`;
}

// What each feature is allowed to import (per the user's spec):
// ideas can import scripts; scripts can import ideas; seo can import both.
export const importAllowed: Record<Feature, Kind[]> = {
  idea: ['script'],
  script: ['idea'],
  seo: ['idea', 'script'],
  teleprompter: [],
};

export const paletteRef = palette;
