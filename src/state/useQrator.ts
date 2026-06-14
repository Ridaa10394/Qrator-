import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import {
  ChannelInfo,
  CreatorDNA,
  DnaDraft,
  Feature,
  IdeaCard,
  Item,
  Kind,
  ScriptSegment,
  TrendCard,
  buildSteps,
  dnaToDraft,
  draftToDna,
  greeting,
  itemToContent,
  itemToSourceText,
  rowToItem,
  segmentsOf,
} from '../data';
import { supabase } from '../lib/supabase';
import { fetchCaptions } from '../lib/captions';

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export type Screen =
  | 'splash' | 'login' | 'signup' | 'connect' | 'handle' | 'starter' | 'building'
  | 'welcome' | 'home' | 'feature' | 'teleprompter' | 'prompter' | 'editor'
  | 'trends' | 'profile' | 'profileEdit' | 'library';
export type Tab = 'home' | 'library' | 'trends' | 'profile';
export type UserType = 'new' | 'established';

export interface Profile {
  name: string;
  email: string;
  handle: string;
  bio: string;
}
export type SelKey = 'tone' | 'niche' | 'audience';
export type Selections = Record<SelKey, string[]>;

export interface Message {
  id: string;
  role: 'user' | 'ai';
  kind: 'text' | 'import' | 'photo' | 'typing' | 'card';
  text?: string;
  srcKind?: Kind;
  itemId?: string;
}

export interface EditDraft {
  title?: string;
  // idea
  ideaCards?: IdeaCard[];
  // script
  segments?: ScriptSegment[];
  // seo
  desc?: string;
  tagsText?: string;
  thumbVisual?: string;
  thumbText?: string;
}

export interface QState {
  screen: Screen;
  userType: UserType;
  email: string;
  password: string;
  authLoading: boolean;
  authError: string | null;
  userId: string | null;
  authResolved: boolean;
  handle: string;
  personaId: string | null;
  channelId: string | null;
  dna: CreatorDNA | null;
  cadence: string | null;
  channelInfo: ChannelInfo | null;
  analyzeError: string | null;
  capDone: number;
  capTotal: number;
  suName: string;
  suEmail: string;
  suPass: string;
  suConfirm: string;
  sel: Selections;
  profile: Profile;
  pDraft: Partial<Profile>;
  dnaDraft: DnaDraft;
  editTarget: 'profile' | 'dna';
  buildStep: number;
  activeTab: Tab;
  trends: TrendCard[] | null;
  trendsLoading: boolean;
  trendsError: string | null;
  expandedTrend: number | null;
  homeTab: 'ideas' | 'scripts' | 'seo';
  feature: Feature;
  chats: Record<string, Message[]>;
  items: Record<string, Item>;
  saved: string[];
  chatInput: string;
  pendingPhoto: boolean;
  pendingImport: string | null;
  voiceText: string;
  showPicker: boolean;
  showAttach: boolean;
  showVoice: boolean;
  showCamera: boolean;
  showToast: boolean;
  toastText: string;
  editId: string | null;
  editScope: 'feature' | 'library' | null;
  editKind: Kind | null;
  editDraft: EditDraft;
  promptId: string | null;
  promptPlaying: boolean;
  promptSpeed: number;
  promptFont: number;
  promptMirror: boolean;
}

const initialState: QState = {
  screen: 'splash',
  userType: 'established',
  email: '',
  password: '',
  authLoading: false,
  authError: null,
  userId: null,
  authResolved: false,
  handle: '',
  personaId: null,
  channelId: null,
  dna: null,
  cadence: null,
  channelInfo: null,
  analyzeError: null,
  capDone: 0,
  capTotal: 0,
  suName: '',
  suEmail: '',
  suPass: '',
  suConfirm: '',
  sel: { tone: [], niche: [], audience: [] },
  profile: {
    name: '',
    email: '',
    handle: '',
    bio: '',
  },
  pDraft: {},
  dnaDraft: { tone: '', phrases: '', formats: '', audience: '', rhythm: '' },
  editTarget: 'profile',
  buildStep: 0,
  activeTab: 'home',
  trends: null,
  trendsLoading: false,
  trendsError: null,
  expandedTrend: null,
  homeTab: 'ideas',
  feature: 'idea',
  chats: {},
  items: {},
  saved: [],
  chatInput: '',
  pendingPhoto: false,
  pendingImport: null,
  voiceText: '',
  showPicker: false,
  showAttach: false,
  showVoice: false,
  showCamera: false,
  showToast: false,
  toastText: '',
  editId: null,
  editScope: null,
  editKind: null,
  editDraft: {},
  promptId: null,
  promptPlaying: false,
  promptSpeed: 2,
  promptFont: 34,
  promptMirror: false,
};

export function useQrator() {
  const [state, setState] = useState<QState>(initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const sessionRef = useRef<Session | null>(null);

  const set = useCallback((patch: Partial<QState>) => setState((s) => ({ ...s, ...patch })), []);
  const setFn = useCallback((fn: (s: QState) => Partial<QState>) => setState((s) => ({ ...s, ...fn(s) })), []);

  // ---- timers ----
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idc = useRef(100);
  const nid = () => 'id' + ++idc.current;

  const pushT = (id: ReturnType<typeof setTimeout>) => {
    timers.current.push(id);
    return id;
  };
  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => {
      clearTimeout(id);
      clearInterval(id as unknown as ReturnType<typeof setInterval>);
    });
    timers.current = [];
  }, []);
  useEffect(() => () => clearTimers(), [clearTimers]);

  // ---- auth session bootstrap ----
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      sessionRef.current = data.session;
      const uid = data.session?.user.id;
      if (!uid) {
        set({ authResolved: true });
        return;
      }
      set({ userId: uid });
      // Hydrate profile + the latest ready Creator DNA + saved/generated items.
      const [{ data: prof }, { data: persona }, { data: itemRows }] = await Promise.all([
        supabase.from('profiles').select('name,handle,email,bio,user_type').eq('id', uid).maybeSingle(),
        supabase.from('personas').select('*').eq('user_id', uid).eq('status', 'ready')
          .order('updated_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('items').select('*').eq('user_id', uid).order('updated_at', { ascending: false }).limit(60),
      ]);
      if (!active) return;
      const hydrated: Record<string, Item> = {};
      (itemRows ?? []).forEach((r: any) => { hydrated[r.id] = rowToItem(r); });
      const savedIds = (itemRows ?? []).filter((r: any) => r.is_saved).map((r: any) => r.id);
      setFn((s) => ({
        profile: {
          ...s.profile,
          name: prof?.name || s.profile.name,
          email: prof?.email || s.profile.email,
          handle: prof?.handle || s.profile.handle,
          bio: prof?.bio || s.profile.bio,
        },
        userType: (prof?.user_type as UserType) || s.userType,
        dna: (persona?.traits as CreatorDNA) ?? s.dna,
        cadence: persona?.cadence ?? s.cadence,
        personaId: persona?.id ?? s.personaId,
        channelId: persona?.channel_id ?? s.channelId,
        // Returning users see their real content; first-timers keep the seed demo items.
        items: Object.keys(hydrated).length ? { ...s.items, ...hydrated } : s.items,
        saved: savedIds.length ? savedIds : s.saved,
        authResolved: true,
        // A logged-in user always lands on Home; onboarding (Connect) is reached via signup / Profile.
        screen: s.screen === 'splash' ? 'home' : s.screen,
        activeTab: 'home',
      }));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      sessionRef.current = session;
      if (event === 'SIGNED_OUT') set({ screen: 'login' });
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [set, setFn]);

  // ---- splash ----
  const leaveSplash = () =>
    setFn((s) => {
      if (s.screen !== 'splash') return {};
      return sessionRef.current ? { screen: 'home', activeTab: 'home' } : { screen: 'login' };
    });

  // ---- auth ----
  const onEmail = (v: string) => set({ email: v, authError: null });
  const onPassword = (v: string) => set({ password: v, authError: null });
  const doLogin = async () => {
    const { email, password } = stateRef.current;
    if (!email.trim() || !password) {
      set({ authError: 'Enter your email and password.' });
      return;
    }
    set({ authLoading: true, authError: null });
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      set({ authLoading: false, authError: error.message });
      return;
    }
    sessionRef.current = data.session;
    clearTimers();
    setFn((s) => ({
      authLoading: false,
      authError: null,
      userId: data.user?.id ?? null,
      screen: 'connect',
      profile: { ...s.profile, email: data.user?.email ?? s.profile.email },
    }));
  };
  const logout = async () => {
    await supabase.auth.signOut();
    sessionRef.current = null;
    clearTimers();
    set({ ...initialState, screen: 'login' });
  };

  // ---- signup ----
  const goSignup = () => set({ screen: 'signup', authError: null });
  const backToLogin = () => set({ screen: 'login', authError: null });
  const onSu = (field: 'suName' | 'suEmail' | 'suPass' | 'suConfirm', v: string) =>
    set({ [field]: v, authError: null } as Partial<QState>);
  const submitSignup = async () => {
    const { suName, suEmail, suPass, suConfirm } = stateRef.current;
    if (!suName.trim() || !suEmail.trim() || suPass.length < 1 || suPass !== suConfirm) return;
    set({ authLoading: true, authError: null });
    const { data, error } = await supabase.auth.signUp({
      email: suEmail.trim(),
      password: suPass,
      options: { data: { name: suName.trim() } },
    });
    if (error) {
      set({ authLoading: false, authError: error.message });
      return;
    }
    // Email confirmation is OFF, so a session is returned immediately.
    sessionRef.current = data.session;
    clearTimers();
    setFn((s) => ({
      authLoading: false,
      authError: null,
      userId: data.user?.id ?? null,
      screen: 'connect',
      profile: { ...s.profile, name: suName.trim(), email: suEmail.trim() },
    }));
  };

  // ---- youtube handle ----
  const goHandle = () => set({ screen: 'handle', analyzeError: null });
  const backToConnect = () => set({ screen: 'connect' });
  const onHandle = (v: string) => set({ handle: v.replace(/[^a-zA-Z0-9_.-]/g, ''), analyzeError: null });

  // Existing-creator DNA handshake: metadata (backend) -> captions (device) -> analyze-dna (backend).
  const runAnalysis = async (handle: string) => {
    clearTimers();
    // 3 real phases drive buildStep: 0=reading channel, 1=fetching captions, 2=distilling DNA.
    set({ userType: 'established', screen: 'building', buildStep: 0, capDone: 0, capTotal: 0, analyzeError: null });
    try {
      const { data: meta, error: e1 } = await supabase.functions.invoke('channel-metadata', { body: { handle } });
      if (e1) throw new Error(e1.message || 'Could not read that channel');
      if (!meta || meta.error) throw new Error(meta?.error || 'Could not read that channel');

      const ids: string[] = (meta.videos || []).map((v: { youtube_video_id: string }) => v.youtube_video_id);
      // Phase 1 done (channel read); phase 2 (captions) begins with a real target count.
      set({ buildStep: 1, personaId: meta.personaId, channelId: meta.channelId, channelInfo: meta.channel, capDone: 0, capTotal: ids.length });

      const caps = await fetchCaptions(ids, (done, total) => set({ capDone: done, capTotal: total }));
      set({ buildStep: 2 }); // captions done; phase 3 (Gemini) begins

      const { data: res, error: e2 } = await supabase.functions.invoke('analyze-dna', {
        body: { personaId: meta.personaId, channelId: meta.channelId, transcripts: caps },
      });
      if (e2) throw new Error(e2.message || 'DNA analysis failed');
      if (!res || res.error) throw new Error(res?.error || 'DNA analysis failed');

      // Persist the creator's own handle so it survives reloads.
      const uid = stateRef.current.userId;
      if (uid) supabase.from('profiles').update({ handle }).eq('id', uid).then(() => {});

      set({ buildStep: 3, dna: res.dna, cadence: res.cadence });
      setFn((s) => ({ profile: { ...s.profile, handle } }));
      pushT(setTimeout(() => set({ screen: 'welcome' }), 500));
    } catch (err) {
      set({ analyzeError: String((err as Error).message || err), screen: 'handle' });
      toast('Analysis failed — try again');
    }
  };

  const submitHandle = () => {
    const handle = (stateRef.current.handle || '').trim();
    if (!handle) return;
    runAnalysis(handle);
  };
  const retrainDNA = () => {
    const handle = (stateRef.current.profile.handle || stateRef.current.handle || '').trim();
    if (!handle) {
      set({ screen: 'handle' });
      return;
    }
    runAnalysis(handle);
  };

  // ---- starter DNA ----
  const goStarter = () => set({ screen: 'starter' });
  const toggleSel = (key: SelKey, val: string) => {
    setFn((s) => {
      const cur = s.sel[key] || [];
      let next: string[];
      if (cur.includes(val)) next = cur.filter((x) => x !== val);
      else if (cur.length < 3) next = [...cur, val];
      else next = cur;
      return { sel: { ...s.sel, [key]: next } };
    });
  };
  const submitStarter = () => {
    const { tone, niche, audience } = stateRef.current.sel;
    if (!tone.length || !niche.length || !audience.length) return;
    connect('new');
  };

  const connect = (type: UserType) => {
    clearTimers();
    set({ userType: type, screen: 'building', buildStep: 0 });
    const total = buildSteps(type).length;
    pushT(
      setInterval(() => {
        setFn((s) => {
          const n = s.buildStep + 1;
          if (n > total) {
            clearTimers();
            pushT(setTimeout(() => set({ screen: 'welcome' }), 460));
            return { buildStep: total };
          }
          return { buildStep: n };
        });
      }, 740),
    );
  };

  const enterApp = () => {
    clearTimers();
    set({ screen: 'home', activeTab: 'home' });
  };

  // ---- nav ----
  const goTab = (t: Tab) => {
    clearTimers();
    set({ screen: t, activeTab: t, showPicker: false });
  };
  const backHome = () => {
    clearTimers();
    set({ screen: 'home', activeTab: 'home', chatInput: '', pendingPhoto: false, pendingImport: null });
  };

  // ---- chat ----
  const openFeature = (f: Feature) => {
    clearTimers();
    if (f === 'teleprompter') {
      set({ screen: 'teleprompter', activeTab: 'home', showPicker: false });
      return;
    }
    setFn((s) => {
      const chats = { ...s.chats };
      if (!chats[f]) chats[f] = [{ id: 'g' + f, role: 'ai', kind: 'text', text: greeting(f) }];
      return {
        screen: 'feature', feature: f, chats, chatInput: '',
        pendingPhoto: false, pendingImport: null, showPicker: false, showAttach: false,
      };
    });
  };

  const onChatInput = (v: string) => set({ chatInput: v });

  // Replace the typing indicator in feature `f` with the generated card.
  const pushCard = (f: Feature, item: Item) => {
    setFn((s) => {
      const items = { ...s.items, [item.id]: item };
      const chats = { ...s.chats };
      const list = (chats[f] || []).filter((m) => m.id !== 'typing');
      list.push({ id: nid(), role: 'ai', kind: 'card', itemId: item.id });
      chats[f] = list;
      return { items, chats };
    });
  };

  // Real generation: persona DNA + transcript exemplars + chat history -> Gemini -> persisted item.
  const runGenerate = async (f: Feature, prompt: string, src: Item | null) => {
    const s = stateRef.current;
    const history = (s.chats[f] || [])
      .filter((m) => m.kind === 'text' && m.text)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text as string }));
    const sourceContent = src ? itemToSourceText(src) : undefined;
    try {
      const { data, error } = await supabase.functions.invoke('generate', {
        body: { personaId: s.personaId, kind: f, prompt, sourceContent, sourceItemId: src && isUuid(src.id) ? src.id : undefined, history },
      });
      if (error) throw new Error(error.message);
      if (!data || data.error || !data.item) throw new Error(data?.error || 'generation failed');
      pushCard(f, rowToItem(data.item));
    } catch {
      // no mock fallback — drop the typing indicator and surface the failure
      setFn((cur) => {
        const chats = { ...cur.chats };
        chats[f] = (chats[f] || []).filter((m) => m.id !== 'typing');
        return { chats };
      });
      toast('Generation failed — try again');
    }
  };

  const sendChat = () => {
    const s = stateRef.current;
    const f = s.feature;
    const txt = (s.chatInput || '').trim();
    const hasPhoto = s.pendingPhoto;
    const impId = s.pendingImport;
    if (!txt && !hasPhoto && !impId) return;
    const src = impId ? s.items[impId] : null;
    const chats = { ...s.chats };
    const list = [...(chats[f] || [])];
    if (impId && src) list.push({ id: nid(), role: 'user', kind: 'import', srcKind: src.kind, text: src.title });
    if (hasPhoto) list.push({ id: nid(), role: 'user', kind: 'photo', text: txt || '' });
    else if (txt) list.push({ id: nid(), role: 'user', kind: 'text', text: txt });
    list.push({ id: 'typing', role: 'ai', kind: 'typing' });
    chats[f] = list;
    set({ chats, chatInput: '', pendingPhoto: false, pendingImport: null });
    clearTimers();
    const prompt = txt || (src ? src.title : '');
    runGenerate(f, prompt, src);
  };

  const pickImport = (srcId: string) => {
    if (!stateRef.current.items[srcId]) return;
    set({ pendingImport: srcId, showAttach: false });
  };
  const removeImport = () => set({ pendingImport: null });
  const removePhoto = () => set({ pendingPhoto: false });

  // ---- save / toast ----
  const toast = (text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    set({ showToast: true, toastText: text });
    toastTimer.current = setTimeout(() => set({ showToast: false }), 1800);
  };
  const saveItem = (itemId: string) => {
    setFn((s) => ({ saved: s.saved.includes(itemId) ? s.saved : [itemId, ...s.saved] }));
    toast('Saved to Library');
    if (isUuid(itemId)) supabase.from('items').update({ is_saved: true }).eq('id', itemId).then(() => {});
  };

  // ---- voice ----
  const openVoice = () => {
    clearTimers();
    Keyboard.dismiss();
    set({ showVoice: true, voiceText: '' });
    // Native: the WhisperVoice component records + transcribes on-device (see submitVoice/cancelVoice).
    if (Platform.OS !== 'web') return;
    // Web has no on-device Whisper — type out a sample so the UI still demos.
    const s = stateRef.current;
    const samples: Record<string, string> = {
      idea: 'My channel is about AI tools for learning',
      script: 'A video about AI in education',
      seo: 'Best AI study tools in 2026',
    };
    const phrase = samples[s.feature] || 'My next video idea';
    let i = 0;
    const iv = setInterval(() => {
      i++;
      set({ voiceText: phrase.slice(0, i) });
      if (i >= phrase.length) clearInterval(iv);
    }, 52);
    pushT(iv);
  };
  // Web mock: drop the (mock) transcript into the input; the user reviews + taps send themselves.
  const stopVoice = () => {
    clearTimers();
    const text = (stateRef.current.voiceText || '').trim();
    set({ showVoice: false, voiceText: '', chatInput: text });
  };
  // Native: WhisperVoice hands back the final on-device transcript — fill the input, don't auto-send.
  const submitVoice = (text: string) => {
    clearTimers();
    set({ showVoice: false, voiceText: '', chatInput: (text || '').trim() });
  };
  const cancelVoice = () => {
    clearTimers();
    set({ showVoice: false, voiceText: '' });
  };

  // ---- camera ----
  const openCamera = () => set({ showCamera: true, showAttach: false });
  const closeCamera = () => set({ showCamera: false });
  const capturePhoto = () => set({ showCamera: false, pendingPhoto: true });

  // ---- sheets ----
  const openPicker = () => set({ showPicker: true });
  const closePicker = () => set({ showPicker: false });
  const openAttach = () => {
    Keyboard.dismiss();
    set({ showAttach: true });
  };
  const closeAttach = () => set({ showAttach: false });

  // ---- editor ----
  const openEditor = (id: string, scope: 'feature' | 'library') => {
    const it = stateRef.current.items[id];
    if (!it) return;
    const d: EditDraft = { title: it.title };
    if (it.kind === 'idea')
      d.ideaCards = (it.ideaCards?.length ? it.ideaCards : (it.ideas || []).map((t) => ({ title: t, angle: '', why_now: '' }))).map((c) => ({ ...c }));
    if (it.kind === 'script') d.segments = segmentsOf(it).map((sg) => ({ ...sg }));
    if (it.kind === 'seo') {
      d.title = it.seoTitle || it.title;
      d.desc = it.desc;
      d.tagsText = (it.tags || []).join(', ');
      d.thumbVisual = it.thumbnail?.visual;
      d.thumbText = it.thumbnail?.text_overlay;
    }
    clearTimers();
    set({ screen: 'editor', editId: id, editScope: scope, editKind: it.kind, editDraft: d, showPicker: false });
  };
  const setDraft = (k: keyof EditDraft, v: string) => setFn((s) => ({ editDraft: { ...s.editDraft, [k]: v } }));

  // segment list editing (script)
  const setSegment = (i: number, field: keyof ScriptSegment, v: string) =>
    setFn((s) => { const a = [...(s.editDraft.segments || [])]; a[i] = { ...a[i], [field]: v }; return { editDraft: { ...s.editDraft, segments: a } }; });
  const addSegment = () =>
    setFn((s) => ({ editDraft: { ...s.editDraft, segments: [...(s.editDraft.segments || []), { label: 'Segment', say: '', direction: '' }] } }));
  const removeSegment = (i: number) =>
    setFn((s) => { const a = [...(s.editDraft.segments || [])]; a.splice(i, 1); return { editDraft: { ...s.editDraft, segments: a } }; });

  // idea-card list editing (brainstorm)
  const setIdeaCard = (i: number, field: keyof IdeaCard, v: string) =>
    setFn((s) => { const a = [...(s.editDraft.ideaCards || [])]; a[i] = { ...a[i], [field]: v }; return { editDraft: { ...s.editDraft, ideaCards: a } }; });
  const addIdeaCard = () =>
    setFn((s) => ({ editDraft: { ...s.editDraft, ideaCards: [...(s.editDraft.ideaCards || []), { title: '', angle: '', why_now: '' }] } }));
  const removeIdeaCard = (i: number) =>
    setFn((s) => { const a = [...(s.editDraft.ideaCards || [])]; a.splice(i, 1); return { editDraft: { ...s.editDraft, ideaCards: a } }; });

  const saveEdit = () => {
    const s = stateRef.current;
    const id = s.editId!;
    const k = s.editKind!;
    const d = s.editDraft;
    const prev = s.items[id] || ({} as Item);
    const it: Item = { ...prev, id, kind: k };
    if (k === 'idea') {
      it.title = d.title || '';
      it.ideaCards = (d.ideaCards || [])
        .filter((c) => (c.title || '').trim())
        .map((c) => ({ title: c.title.trim(), angle: (c.angle || '').trim(), why_now: (c.why_now || '').trim() || undefined }));
      it.ideas = undefined;
    }
    if (k === 'script') {
      it.title = d.title || '';
      it.segments = (d.segments || [])
        .filter((sg) => (sg.say || '').trim())
        .map((sg) => ({ label: (sg.label || '').trim() || 'Segment', say: sg.say.trim(), direction: (sg.direction || '').trim() || undefined }));
      it.hook = undefined; it.intro = undefined; it.points = undefined; it.cta = undefined;
    }
    if (k === 'seo') {
      it.title = d.title || '';
      it.seoTitle = d.title;
      it.desc = d.desc;
      it.tags = (d.tagsText || '').split(',').map((x) => x.trim()).filter(Boolean);
      it.thumbnail = d.thumbVisual || d.thumbText ? { visual: d.thumbVisual || '', text_overlay: d.thumbText || '' } : undefined;
    }
    it.meta = 'Edited just now';
    if (isUuid(id)) supabase.from('items').update({ title: it.title, content: itemToContent(it) }).eq('id', id).then(() => {});
    const back = s.editScope === 'library' ? 'library' : 'feature';
    setFn((cur) => ({
      items: { ...cur.items, [id]: it },
      saved: cur.saved.includes(id) ? cur.saved : [id, ...cur.saved],
      screen: back as Screen,
      activeTab: back === 'library' ? 'library' : cur.activeTab,
    }));
    toast('Saved');
  };
  const cancelEdit = () => {
    const back = stateRef.current.editScope === 'library' ? 'library' : 'feature';
    set({ screen: back as Screen });
  };

  const toggleType = () => setFn((s) => ({ userType: s.userType === 'new' ? 'established' : 'new' }));

  // ---- profile ----
  const openProfileEdit = () => setFn((s) => ({ screen: 'profileEdit', editTarget: 'profile', pDraft: { ...s.profile }, dnaDraft: dnaToDraft(s.dna, s.cadence) }));
  const openDnaEdit = () => setFn((s) => ({ screen: 'profileEdit', editTarget: 'dna', pDraft: { ...s.profile }, dnaDraft: dnaToDraft(s.dna, s.cadence) }));
  const onP = (field: keyof Profile, v: string) =>
    setFn((s) => ({ pDraft: { ...s.pDraft, [field]: field === 'handle' ? v.replace(/[^a-zA-Z0-9_.-]/g, '') : v } }));
  const onPDna = (field: keyof DnaDraft, v: string) =>
    setFn((s) => ({ dnaDraft: { ...s.dnaDraft, [field]: v } }));
  // Columns to persist on the personas row when DNA is edited (mirror analyze-dna's write).
  const dnaCols = (dna: CreatorDNA, cadence: string | null) => ({
    traits: dna,
    tone: dna.tone?.value ?? null,
    signature_phrases: dna.catchphrases.map((c) => c.phrase),
    formats: dna.video_formats.map((f) => f.format),
    audience: dna.target_audience,
    niche: dna.niche ? [dna.niche] : [],
    cadence,
  });
  const saveProfile = async () => {
    const s = stateRef.current;
    const profile = { ...s.profile, ...s.pDraft };
    const dna = draftToDna(s.dnaDraft, s.dna);
    const cadence = (s.dnaDraft.rhythm || '').trim() || s.cadence;
    set({ profile, dna, cadence, screen: 'profile' });
    toast('Profile updated');
    const uid = s.userId;
    if (!uid) return;
    supabase.from('profiles').update({ name: profile.name, handle: profile.handle, bio: profile.bio }).eq('id', uid).then(() => {});
    if (s.personaId) {
      supabase.from('personas').update(dnaCols(dna, cadence)).eq('id', s.personaId).then(() => {});
    } else {
      // No analyzed persona yet — create one so the edited DNA persists + powers generation.
      const { data } = await supabase
        .from('personas')
        .insert({ user_id: uid, status: 'ready', source: 'starter', ...dnaCols(dna, cadence) })
        .select('id')
        .maybeSingle();
      if (data?.id) set({ personaId: data.id });
    }
  };
  const cancelProfile = () => set({ screen: 'profile' });

  // ---- prompter (scroll is driven by the Prompter screen) ----
  const openPrompter = (id: string) => set({ screen: 'prompter', promptId: id, promptPlaying: true });
  const promptFromScript = (id: string) => {
    clearTimers();
    openPrompter(id);
  };
  const setPlaying = (v: boolean) => set({ promptPlaying: v });
  const togglePlay = () => setFn((s) => ({ promptPlaying: !s.promptPlaying }));
  const speedUp = () => setFn((s) => ({ promptSpeed: Math.min(6, s.promptSpeed + 1) }));
  const speedDown = () => setFn((s) => ({ promptSpeed: Math.max(1, s.promptSpeed - 1) }));
  const fontUp = () => setFn((s) => ({ promptFont: Math.min(54, s.promptFont + 4) }));
  const fontDown = () => setFn((s) => ({ promptFont: Math.max(24, s.promptFont - 4) }));
  const toggleMirror = () => setFn((s) => ({ promptMirror: !s.promptMirror }));
  const exitPrompter = () => set({ screen: 'teleprompter', promptPlaying: false });

  const setHomeTab = (t: 'ideas' | 'scripts' | 'seo') => set({ homeTab: t });

  // ---- trends (live "what to make next" scout) ----
  // Loads once per session; manual Refresh forces a re-fetch. Conserves YT quota (no auto-refetch).
  const loadTrends = async (force = false) => {
    const s = stateRef.current;
    if (s.trendsLoading) return;
    if (s.trends && !force) return;
    set({ trendsLoading: true, trendsError: null, ...(force ? { trends: null, expandedTrend: null } : {}) });
    try {
      const { data, error } = await supabase.functions.invoke('trends', { body: { personaId: stateRef.current.personaId } });
      if (error) {
        // FunctionsHttpError carries the real body on .context (a Response).
        let msg = error.message;
        try { const j = await (error as any)?.context?.json?.(); if (j?.error) msg = j.error; } catch { /* ignore */ }
        throw new Error(msg);
      }
      if (!data || data.error) throw new Error(data?.error || 'Could not load trends');
      set({ trends: Array.isArray(data.trends) ? (data.trends as TrendCard[]) : [], trendsLoading: false });
    } catch (err) {
      const raw = String((err as Error)?.message || err || '');
      const friendly = !raw || /non-2xx|failed to fetch/i.test(raw) ? 'Couldn’t load trends right now — try again.' : raw;
      set({ trendsLoading: false, trendsError: friendly });
    }
  };
  const refreshTrends = () => loadTrends(true);
  const toggleTrend = (i: number) => setFn((s) => ({ expandedTrend: s.expandedTrend === i ? null : i }));
  // Send a trend straight into Brainstorm with the topic prefilled (user reviews + taps send).
  const makeFromTrend = (seed: string) => {
    openFeature('idea');
    set({ chatInput: seed });
  };

  return {
    state,
    actions: {
      leaveSplash,
      onEmail, onPassword, doLogin, logout, connect, enterApp,
      goSignup, backToLogin, onSu, submitSignup,
      goHandle, backToConnect, onHandle, submitHandle, retrainDNA,
      goStarter, toggleSel, submitStarter,
      openProfileEdit, openDnaEdit, onP, onPDna, saveProfile, cancelProfile,
      goTab, backHome, openFeature, onChatInput, sendChat, pickImport, removeImport, removePhoto,
      saveItem, openVoice, stopVoice, submitVoice, cancelVoice, openCamera, closeCamera, capturePhoto,
      openPicker, closePicker, openAttach, closeAttach,
      openEditor, setDraft, saveEdit, cancelEdit, toggleType,
      setSegment, addSegment, removeSegment, setIdeaCard, addIdeaCard, removeIdeaCard,
      promptFromScript, setPlaying, togglePlay, speedUp, speedDown, fontUp, fontDown, toggleMirror, exitPrompter,
      setHomeTab,
      loadTrends, refreshTrends, toggleTrend, makeFromTrend,
    },
  };
}

export type QActions = ReturnType<typeof useQrator>['actions'];
