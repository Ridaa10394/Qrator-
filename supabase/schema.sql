-- ============================================================================
-- Qrator — database schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Coach is intentionally omitted for now.
--
-- Entity map:
--   auth.users (managed by Supabase Auth)
--     └─ profiles            1:1   the person (name, handle, bio, new/established)
--   channels                 canonical public YouTube data (deduped by yt id)
--     ├─ user_channels       N:M   who analyzed / owns which channel
--     ├─ videos              1:N   public video metadata (+ transcript, later)
--     └─ personas            the derived "Creator DNA" (per user + channel)
--   items                    every generated/saved suggestion (idea|script|seo)
--   conversations / messages the feature-chat history (optional for MVP)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PROFILES  — 1:1 with auth.users (mirrors the `Profile` type in the app)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text,
  email       text,
  handle      text,                        -- the creator's own @handle (shown on Profile)
  bio         text,
  user_type   text not null default 'established'
              check (user_type in ('new', 'established')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. CHANNELS — canonical public data about ANY YouTube channel.
--    Populated by the server-side scraper (API key, no auth needed).
--    Deduped by youtube_channel_id so two users analyzing the same channel
--    share one row.
-- ---------------------------------------------------------------------------
create table public.channels (
  id                 uuid primary key default gen_random_uuid(),
  youtube_channel_id text unique not null,         -- "UC..." id from the Data API
  handle             text,                          -- "@handle" (can change over time)
  title              text,
  description        text,
  thumbnail_url      text,
  subscriber_count   bigint,
  video_count        bigint,
  view_count         bigint,
  country            text,
  published_at       timestamptz,                   -- channel creation date
  raw                jsonb,                          -- full API payload, for re-processing
  fetched_at         timestamptz not null default now(),
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. USER_CHANNELS — who is looking at / owns which channel.
--    role='analyzed' + verified=false  -> pasted a handle (phase 1)
--    role='owner'    + verified=true   -> proved ownership via OAuth (phase 3)
-- ---------------------------------------------------------------------------
create table public.user_channels (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  channel_id  uuid not null references public.channels(id) on delete cascade,
  role        text not null default 'analyzed' check (role in ('analyzed', 'owner')),
  verified    boolean not null default false,        -- true once OAuth proves ownership
  is_primary  boolean not null default false,        -- the channel whose DNA is "active"
  created_at  timestamptz not null default now(),
  unique (user_id, channel_id)
);

-- ---------------------------------------------------------------------------
-- 4. VIDEOS — public metadata per channel; transcript filled in later
--    (caption download as owner, or on-device/Groq Whisper).
-- ---------------------------------------------------------------------------
create table public.videos (
  id                 uuid primary key default gen_random_uuid(),
  channel_id         uuid not null references public.channels(id) on delete cascade,
  youtube_video_id   text unique not null,
  title              text,
  description        text,
  tags               text[],
  published_at       timestamptz,
  duration_seconds   integer,
  view_count         bigint,
  like_count         bigint,
  comment_count      bigint,
  thumbnail_url      text,
  transcript         text,                            -- null until fetched
  transcript_source  text check (transcript_source in ('caption', 'whisper')),
  raw                jsonb,
  fetched_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. PERSONAS — the "Creator DNA" derived from a channel, per user.
--    Headline columns mirror src/data.ts `traits`; `system_prompt` is the
--    distilled persona fed to the model when generating ideas/scripts/seo.
--    source='channel' = scraped; source='starter' = the "new creator" path.
-- ---------------------------------------------------------------------------
create table public.personas (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  channel_id        uuid references public.channels(id) on delete set null,
  status            text not null default 'building'
                    check (status in ('building', 'ready', 'failed')),
  tone              text,
  signature_phrases text[],
  formats           text[],
  audience          text,
  cadence           text,
  niche             text[],
  system_prompt     text,                              -- persona as a model system prompt
  summary           text,                              -- human-readable summary
  traits            jsonb default '{}'::jsonb,          -- extra / future label:value traits
  source            text not null default 'channel'
                    check (source in ('channel', 'starter')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. ITEMS — every generated/saved suggestion (the app's `Item` type).
--    Common fields are columns; kind-specific payload lives in `content`:
--      idea   -> { "ideas": string[] }
--      script -> { "hook": string, "intro": string, "points": string[], "cta": string }
--      seo    -> { "seoTitle": string, "desc": string, "tags": string[] }
--    source_item_id captures import lineage (Brainstorm<-script, etc.).
-- ---------------------------------------------------------------------------
create table public.items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  channel_id     uuid references public.channels(id) on delete set null,
  persona_id     uuid references public.personas(id) on delete set null,
  kind           text not null check (kind in ('idea', 'script', 'seo')),
  title          text not null default '',
  content        jsonb not null default '{}'::jsonb,
  source_prompt  text,                                  -- what the user typed
  source_item_id uuid references public.items(id) on delete set null,
  is_saved       boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. CONVERSATIONS + MESSAGES — feature-chat history (optional for MVP).
--    'typing' is a transient UI state and is intentionally NOT persisted.
-- ---------------------------------------------------------------------------
create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  feature     text not null check (feature in ('idea', 'script', 'seo')),
  channel_id  uuid references public.channels(id) on delete set null,
  created_at  timestamptz not null default now()
);

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role            text not null check (role in ('user', 'ai')),
  kind            text not null check (kind in ('text', 'import', 'photo', 'card')),
  text            text,
  src_kind        text check (src_kind in ('idea', 'script', 'seo')),
  item_id         uuid references public.items(id) on delete set null,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index on public.user_channels (user_id);
create index on public.videos (channel_id);
create index on public.personas (user_id);
create index on public.items (user_id, kind);
create index on public.items (user_id, is_saved);
create index on public.messages (conversation_id);

-- ---------------------------------------------------------------------------
-- updated_at touch trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated  before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger trg_personas_updated  before update on public.personas
  for each row execute function public.touch_updated_at();
create trigger trg_items_updated     before update on public.items
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile row when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row Level Security
--   Per-user tables: a user only ever sees their own rows.
--   channels / videos: public YouTube data — any signed-in user may READ;
--   writes happen only through the server-side scraper (service role, which
--   bypasses RLS), so no client write policy is defined for them.
-- ============================================================================
alter table public.profiles      enable row level security;
alter table public.channels      enable row level security;
alter table public.user_channels enable row level security;
alter table public.videos        enable row level security;
alter table public.personas      enable row level security;
alter table public.items         enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;

-- profiles: own row only
create policy "profiles_self" on public.profiles
  for all to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- channels & videos: readable by any signed-in user (public data)
create policy "channels_read" on public.channels
  for select to authenticated using (true);
create policy "videos_read" on public.videos
  for select to authenticated using (true);

-- user_channels / personas / items / conversations: own rows only
create policy "user_channels_own" on public.user_channels
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "personas_own" on public.personas
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items_own" on public.items
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "conversations_own" on public.conversations
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- messages: own them via the parent conversation
create policy "messages_own" on public.messages
  for all to authenticated
  using (exists (select 1 from public.conversations c
                 where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.conversations c
                      where c.id = conversation_id and c.user_id = auth.uid()));
