-- Saved links per user with Row Level Security.
-- Run via Supabase SQL editor or `supabase db push` when using Supabase CLI.

create table if not exists public.saved_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null,
  title text,
  category text not null default 'General',
  tags text[] not null default '{}',
  is_favorite boolean not null default false,
  platform_name text,
  platform_color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_links_user_id_idx on public.saved_links (user_id);
create index if not exists saved_links_category_idx on public.saved_links (category);

alter table public.saved_links enable row level security;

create policy "saved_links_select_own"
  on public.saved_links for select
  using (auth.uid() = user_id);

create policy "saved_links_insert_own"
  on public.saved_links for insert
  with check (auth.uid() = user_id);

create policy "saved_links_update_own"
  on public.saved_links for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "saved_links_delete_own"
  on public.saved_links for delete
  using (auth.uid() = user_id);

create or replace function public.set_saved_links_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists saved_links_set_updated_at on public.saved_links;
create trigger saved_links_set_updated_at
  before update on public.saved_links
  for each row execute function public.set_saved_links_updated_at();
