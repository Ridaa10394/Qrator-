// Content, icon paths, and generation logic ported from the prototype's <script>.
import { palette } from './theme';

export type Kind = 'idea' | 'script' | 'seo';
export type Feature = 'idea' | 'script' | 'seo' | 'teleprompter';

export interface Item {
  id: string;
  kind: Kind;
  title: string;
  meta: string;
  ideas?: string[];
  hook?: string;
  intro?: string;
  points?: string[];
  cta?: string;
  seoTitle?: string;
  desc?: string;
  tags?: string[];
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

export const traits = [
  { label: 'Tone', value: 'Warm, fast-paced, a little nerdy', dot: '#25344F' },
  { label: 'Signature phrases', value: '“Quick heads up” · “Let’s get into it” · “See you then”', dot: '#632024' },
  { label: 'Best formats', value: 'Tutorials · Tool round-ups · Honest reviews', dot: '#6F4D38' },
  { label: 'Audience', value: '22–34 · self-learners & makers', dot: '#617891' },
  { label: 'Upload rhythm', value: 'Weekly · Tuesday & Friday evenings', dot: '#9A6A4B' },
];

export const welcomeFacts = [
  { label: 'Voice', value: 'Warm & fast-paced' },
  { label: 'Best formats', value: 'Tutorials, round-ups' },
  { label: 'Cadence', value: 'Twice weekly' },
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

// Map the rich DNA into the {label,value,dot} cards the Profile screen already renders.
// Falls back to the static `traits` when there's no DNA yet.
export function dnaToTraits(dna: CreatorDNA | null, cadence?: string | null): typeof traits {
  if (!dna) return traits;
  const out: typeof traits = [];
  if (dna.tone?.value) out.push({ label: 'Tone', value: dna.tone.value, dot: '#25344F' });
  if (dna.catchphrases?.length)
    out.push({ label: 'Signature phrases', value: dna.catchphrases.map((c) => `“${c.phrase}”`).join(' · '), dot: '#632024' });
  if (dna.video_formats?.length)
    out.push({ label: 'Best formats', value: dna.video_formats.map((f) => f.format).join(' · '), dot: '#6F4D38' });
  if (dna.target_audience) out.push({ label: 'Audience', value: dna.target_audience, dot: '#617891' });
  if (cadence) out.push({ label: 'Upload rhythm', value: cadence, dot: '#9A6A4B' });
  return out.length ? out : traits;
}

// Map the DNA into the 3 {label,value} facts the Welcome screen renders.
export function dnaToWelcomeFacts(dna: CreatorDNA | null): typeof welcomeFacts {
  if (!dna) return welcomeFacts;
  const out: typeof welcomeFacts = [];
  if (dna.tone?.value) out.push({ label: 'Voice', value: dna.tone.value });
  if (dna.video_formats?.length)
    out.push({ label: 'Best formats', value: dna.video_formats.slice(0, 2).map((f) => f.format).join(', ') });
  if (dna.niche) out.push({ label: 'Niche', value: dna.niche });
  return out.length ? out : welcomeFacts;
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

const titleCase = (s: string) => (s || '').replace(/\b\w/g, (c) => c.toUpperCase());

export function makeItem(f: Feature, prompt: string, id: string, src: Item | null): Item {
  const p = (prompt || 'your topic').trim();
  const fromKind = src ? src.kind : null;
  if (f === 'idea') {
    const title = src ? 'Spin-offs from "' + p + '"' : 'Ideas: ' + titleCase(p);
    const base =
      fromKind === 'script'
        ? [`A follow-up to "${p}"`, `The mistakes I made in "${p}"`, `"${p}" — 6 months later`, `Reacting to your comments on "${p}"`]
        : [`The honest truth about ${p} (no hype)`, `I tested ${p} for 7 days — here's what happened`, `${p}: 5 things nobody tells you`, `Turn ${p} into a weekend project`];
    return { id, kind: 'idea', title, meta: 'Just now', ideas: base };
  }
  if (f === 'script') {
    return {
      id,
      kind: 'script',
      title: titleCase(p),
      meta: 'Just now',
      hook: `What if ${p} is way simpler than everyone makes it look? I spent a week finding out.`,
      intro: "Quick heads up: no sponsors, just what actually worked. Let's get into it.",
      points: [`Why ${p} matters more in 2026`, 'The one mistake beginners always make', 'My exact step-by-step setup', 'The result, with real numbers'],
      cta: "If this helped, subscribe — next week I'm going deeper. See you then.",
    };
  }
  // seo
  return {
    id,
    kind: 'seo',
    title: titleCase(p),
    meta: 'Just now',
    seoTitle: `${titleCase(p)} — The Honest Guide (2026)`,
    desc: `Everything I learned about ${p}, in one video. Full breakdown, timestamps and resources below. No fluff, no sponsors.`,
    tags: ['#' + p.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 16), '#youtube', '#creator', '#howto', '#2026'],
  };
}

export function scriptText(it: Item): string[] {
  const parts: string[] = [];
  if (it.hook) parts.push(it.hook);
  if (it.intro) parts.push(it.intro);
  (it.points || []).forEach((p) => parts.push(p));
  if (it.cta) parts.push(it.cta);
  return parts;
}

export function wordCount(it: Item) {
  return scriptText(it).join(' ').split(/\s+/).filter(Boolean).length;
}

// What each feature is allowed to import (per the user's spec):
// ideas can import scripts; scripts can import ideas; seo can import both.
export const importAllowed: Record<Feature, Kind[]> = {
  idea: ['script'],
  script: ['idea'],
  seo: ['idea', 'script'],
  teleprompter: [],
};

export const SEED_ITEMS: Record<string, Item> = {
  i1: {
    id: 'i1', kind: 'idea', title: 'Morning routine video ideas', meta: 'Edited 5d ago',
    ideas: [
      'I tried the viral 5-to-9 routine for a week',
      "The lazy person's morning routine that actually works",
      'Morning routines of people who hate mornings',
      'What 30 days of 5am wake-ups did to me',
    ],
  },
  s1: {
    id: 's1', kind: 'script', title: '7 Notion templates that run my life', meta: 'Edited 2d ago',
    hook: "I haven't opened a to-do app in 8 months — these 7 Notion templates replaced all of them.",
    intro: "Quick heads up: none of these are paid. Let's get into it.",
    points: ['The dashboard that opens my whole day', 'A content calendar that fills itself', 'The 2-minute weekly review', 'Finance tracker my accountant loves'],
    cta: "Templates are free in the description — grab them and tell me which one you'd use. See you then.",
  },
  q1: {
    id: 'q1', kind: 'seo', title: 'Cheap gear that looks expensive', meta: 'Edited 1w ago',
    seoTitle: 'Cheap Camera Gear That Looks Expensive (2026)',
    desc: "I shot an entire video on budget gear to prove price isn't everything. Full list + sample footage below. No sponsors.",
    tags: ['#filmmaking', '#budgetgear', '#contentcreator', '#cameragear', '#youtubesetup'],
  },
};

export const paletteRef = palette;
