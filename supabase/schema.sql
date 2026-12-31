create extension if not exists pgcrypto;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null default '',
  source_name text not null,
  source_url text not null unique,
  published_at timestamptz not null,
  category text not null check (category in ('update','event','announcement','community')),
  game_name text not null default 'Roblox',
  game_slug text not null default 'roblox',
  image_url text,
  verified boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.news_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  feed_url text not null unique,
  category text not null check (category in ('update','event','announcement','community')),
  game_name text not null default 'Roblox',
  game_slug text not null default 'roblox',
  trusted boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists articles_published_at_idx on public.articles (published_at desc);
create index if not exists articles_game_slug_idx on public.articles (game_slug);
create index if not exists articles_status_idx on public.articles (status);
create index if not exists news_sources_active_idx on public.news_sources (active, trusted);

alter table public.articles enable row level security;
alter table public.news_sources enable row level security;

drop policy if exists "Published articles are readable by everyone" on public.articles;
create policy "Published articles are readable by everyone"
  on public.articles for select to anon, authenticated
  using (status = 'published');

-- news_sources has no public policies: source management is server-only.
-- All writes and source management use the server-side service role key.
grant select on public.articles to anon, authenticated;
grant select, insert, update, delete on public.articles, public.news_sources to service_role;

insert into public.news_sources (name, feed_url, category, game_name, game_slug, trusted, active)
values
  ('Roblox DevForum · Announcements', 'https://devforum.roblox.com/c/updates/announcements/36.rss', 'announcement', 'Roblox', 'roblox', true, true),
  ('Roblox DevForum · Releases', 'https://devforum.roblox.com/c/updates/releases/14.rss', 'update', 'Roblox', 'roblox', true, true)
on conflict (feed_url) do nothing;


create table if not exists public.game_updates (
  id uuid primary key default gen_random_uuid(),
  universe_id bigint not null,
  game_name text not null,
  title text not null,
  summary text not null default '',
  source_url text not null unique,
  published_at timestamptz not null default now(),
  verified boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.game_codes (
  id uuid primary key default gen_random_uuid(),
  universe_id bigint not null,
  game_name text not null,
  code text not null,
  reward text not null default '',
  expires_at timestamptz,
  source_url text not null,
  verified boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists game_updates_universe_idx on public.game_updates (universe_id, published_at desc);
alter table public.game_codes drop constraint if exists game_codes_source_url_key;
create unique index if not exists game_codes_universe_code_idx on public.game_codes (universe_id, code);
create index if not exists game_codes_universe_idx on public.game_codes (universe_id, created_at desc);
alter table public.game_updates enable row level security;
alter table public.game_codes enable row level security;
drop policy if exists "Published game updates are public" on public.game_updates;
create policy "Published game updates are public" on public.game_updates for select to anon, authenticated using (status = 'published' and verified = true);
drop policy if exists "Published game codes are public" on public.game_codes;
create policy "Published game codes are public" on public.game_codes for select to anon, authenticated using (status = 'published' and verified = true);
grant select on public.game_updates, public.game_codes to anon, authenticated;
grant select, insert, update, delete on public.game_updates, public.game_codes to service_role;
