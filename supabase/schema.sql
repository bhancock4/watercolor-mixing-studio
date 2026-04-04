-- ============================================================
-- SLH Watercolor Mixing Studio — Supabase Schema
-- Run this in the Supabase SQL Editor after creating your project.
-- ============================================================

-- profiles: extends auth.users with app-specific data
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- paint_preferences: replaces localStorage paintEnabledMap
create table public.paint_preferences (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  enabled_map jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);

-- mix_data: replaces localStorage mixData
create table public.mix_data (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);

-- custom_colors: user-saved named colors (future feature)
create table public.custom_colors (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  hex         text not null,
  paint_indices int[] not null,
  ratios      float[] not null,
  water_ratio int not null default 0,
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_custom_colors_user on public.custom_colors(user_id);

-- palettes: named palette collections (future feature)
create table public.palettes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_palettes_user on public.palettes(user_id);

-- palette_items: join table linking palettes to colors or tube paints
create table public.palette_items (
  id              uuid primary key default gen_random_uuid(),
  palette_id      uuid not null references public.palettes(id) on delete cascade,
  custom_color_id uuid references public.custom_colors(id) on delete set null,
  paint_index     int,
  sort_order      int not null default 0,
  constraint chk_one_source check (
    (custom_color_id is not null)::int + (paint_index is not null)::int = 1
  )
);
create index idx_palette_items_palette on public.palette_items(palette_id);

-- paintings: uploaded images linked to palettes (future feature)
create table public.paintings (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null,
  image_path   text not null,
  palette_id   uuid references public.palettes(id) on delete set null,
  ai_analysis  jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index idx_paintings_user on public.paintings(user_id);

-- ============================================================
-- Row-Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.paint_preferences enable row level security;
alter table public.mix_data enable row level security;
alter table public.custom_colors enable row level security;
alter table public.palettes enable row level security;
alter table public.palette_items enable row level security;
alter table public.paintings enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- paint_preferences
create policy "Own paint prefs" on public.paint_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- mix_data
create policy "Own mix data" on public.mix_data
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- custom_colors
create policy "Own custom colors" on public.custom_colors
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- palettes
create policy "Own palettes" on public.palettes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- palette_items (via palette ownership)
create policy "Own palette items" on public.palette_items
  for all using (
    palette_id in (select id from public.palettes where user_id = auth.uid())
  )
  with check (
    palette_id in (select id from public.palettes where user_id = auth.uid())
  );

-- paintings
create policy "Own paintings" on public.paintings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- Auto-create profile on signup
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Storage bucket (create via Dashboard or uncomment below)
-- ============================================================
 insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
 values ('paintings', 'paintings', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']);
--
 create policy "Users upload to own folder"
   on storage.objects for insert
   with check (bucket_id = 'paintings' and (storage.foldername(name))[1] = auth.uid()::text);
--
 create policy "Users read own images"
   on storage.objects for select
   using (bucket_id = 'paintings' and (storage.foldername(name))[1] = auth.uid()::text);
--
 create policy "Users delete own images"
   on storage.objects for delete
   using (bucket_id = 'paintings' and (storage.foldername(name))[1] = auth.uid()::text);
