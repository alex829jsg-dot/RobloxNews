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
  status text not null default 'published' check (status in ('draft','published','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists articles_published_at_idx on public.articles (published_at desc);
create index if not exists articles_game_slug_idx on public.articles (game_slug);
create index if not exists articles_status_idx on public.articles (status);

alter table public.articles enable row level security;
create policy "Published articles are readable by everyone"
  on public.articles for select
  using (status = 'published');

-- Writes are performed only by the server using SUPABASE_SERVICE_ROLE_KEY.
