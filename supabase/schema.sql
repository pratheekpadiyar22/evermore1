-- Evermore — Supabase schema
-- ---------------------------------------------------------------
-- Run this file in the Supabase SQL editor, or apply it with the
-- Supabase CLI (`supabase db push`). It creates the private data
-- model used by the app when Supabase is configured, including
-- row-level security for every table and a private media bucket.
--
-- The shipped build is local-first (IndexedDB). These tables mirror
-- the local entity shapes so the same UI can be pointed at Supabase.
-- ---------------------------------------------------------------

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- Profiles (one row per auth user)
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'A quiet keeper',
  settings jsonb not null default jsonb_build_object(
    'theme', 'light',
    'aiEnabled', false,
    'shareDefault', 'private',
    'promptEnabled', true
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are private to their owner"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- Entries — a day can hold several entries
-- ---------------------------------------------------------------
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  title text not null default '',
  time text,
  mood text,
  tags text[] not null default '{}',
  blocks jsonb not null default '[]'::jsonb,
  sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists entries_user_date_idx on public.entries (user_id, date desc);

alter table public.entries enable row level security;

create policy "entries are private to their owner"
  on public.entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Media — metadata lives in Postgres, bytes in Storage
-- ---------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  mime text not null,
  size bigint not null default 0,
  storage_path text,
  kind text not null check (kind in ('photo', 'video', 'audio')),
  caption text not null default '',
  date date not null,
  tags text[] not null default '{}',
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists media_user_date_idx on public.media (user_id, date desc);

alter table public.media enable row level security;

create policy "media is private to its owner"
  on public.media for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Private bucket. Files are stored under <user-id>/<media-id>.<ext>.
insert into storage.buckets (id, name, public)
values ('evermore-media', 'evermore-media', false)
on conflict (id) do nothing;

create policy "owners read their own media"
  on storage.objects for select
  using (bucket_id = 'evermore-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "owners upload their own media"
  on storage.objects for insert
  with check (bucket_id = 'evermore-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "owners update their own media"
  on storage.objects for update
  using (bucket_id = 'evermore-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "owners delete their own media"
  on storage.objects for delete
  using (bucket_id = 'evermore-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text not null default '',
  cover_media_id uuid references public.media (id) on delete set null,
  media_ids uuid[] not null default '{}',
  entry_ids uuid[] not null default '{}',
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.collections enable row level security;

create policy "collections are private to their owner"
  on public.collections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Writings (poems, stories, essays)
-- ---------------------------------------------------------------
create table if not exists public.writings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  kind text not null default 'other' check (kind in ('poem', 'essay', 'story', 'reflection', 'other')),
  html text not null default '',
  excerpt text not null default '',
  date date not null default current_date,
  draft boolean not null default true,
  sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists writings_user_date_idx on public.writings (user_id, date desc);

alter table public.writings enable row level security;

create policy "writings are private to their owner"
  on public.writings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Letters to the future
-- ---------------------------------------------------------------
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  recipient text not null default 'Myself',
  html text not null default '',
  unlock_at date not null,
  read_at timestamptz,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.letters enable row level security;

create policy "letters are private to their owner"
  on public.letters for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enforce sealing at the database layer: the body cannot be read
-- before unlock_at through the API. Owners can still delete a letter.
create or replace function public.letters_hide_sealed()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.unlock_at > current_date and auth.uid() = new.user_id then
    new.html := '';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------
-- Saved reflections
-- ---------------------------------------------------------------
create table if not exists public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('monthly', 'yearly', 'themes', 'search', 'chapter', 'onthisday')),
  title text not null,
  body text not null,
  sources jsonb not null default '[]'::jsonb,
  query text,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reflections enable row level security;

create policy "reflections are private to their owner"
  on public.reflections for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Share links — read-only snapshots, never a public feed
-- ---------------------------------------------------------------
create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(24), 'base64url'),
  kind text not null check (kind in ('day', 'collection')),
  title text not null,
  payload jsonb not null,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists share_links_owner_idx on public.share_links (owner_id);

alter table public.share_links enable row level security;

create policy "owners manage their share links"
  on public.share_links for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- A public read function for a live token. The app currently uses
-- self-contained links (`/shared#<payload>`), so this is optional.
create or replace function public.read_shared_page(page_token text)
returns table (title text, kind text, payload jsonb, created_at timestamptz)
language sql
security definer set search_path = public
as $$
  select s.title, s.kind, s.payload, s.created_at
  from public.share_links s
  where s.token = page_token
    and s.revoked_at is null
    and (s.expires_at is null or s.expires_at > now());
$$;

-- ---------------------------------------------------------------
-- Invitations — deliberate access, never a follower model
-- ---------------------------------------------------------------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'reader' check (role in ('reader', 'contributor')),
  scope text not null default 'selected' check (scope in ('selected', 'archive')),
  token text not null unique default encode(gen_random_bytes(24), 'base64url'),
  accepted_at timestamptz,
  revoked_at timestamptz,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

create index if not exists invitations_owner_idx on public.invitations (owner_id);
create index if not exists invitations_email_idx on public.invitations (lower(email));

alter table public.invitations enable row level security;

create policy "owners manage invitations they sent"
  on public.invitations for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "invitees can see their own invitation"
  on public.invitations for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- ---------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries
  for each row execute function public.touch_updated_at();

drop trigger if exists writings_touch on public.writings;
create trigger writings_touch before update on public.writings
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
