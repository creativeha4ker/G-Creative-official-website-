-- G-Best Sound Music: Supabase setup
-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  genre text,
  description text,
  audio_path text not null,
  cover_path text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.songs enable row level security;

create or replace function public.is_music_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

drop policy if exists "Public can read published songs" on public.songs;
create policy "Public can read published songs" on public.songs
for select using (published = true or public.is_music_admin());

drop policy if exists "Admins can insert songs" on public.songs;
create policy "Admins can insert songs" on public.songs
for insert to authenticated with check (public.is_music_admin());

drop policy if exists "Admins can update songs" on public.songs;
create policy "Admins can update songs" on public.songs
for update to authenticated using (public.is_music_admin()) with check (public.is_music_admin());

drop policy if exists "Admins can delete songs" on public.songs;
create policy "Admins can delete songs" on public.songs
for delete to authenticated using (public.is_music_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music', 'music', true, 52428800, array['audio/mpeg','audio/mp3','audio/wav','audio/aac','audio/ogg','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "Public can read music files" on storage.objects;
create policy "Public can read music files" on storage.objects
for select using (bucket_id = 'music');

drop policy if exists "Admins can upload music files" on storage.objects;
create policy "Admins can upload music files" on storage.objects
for insert to authenticated with check (bucket_id = 'music' and public.is_music_admin());

drop policy if exists "Admins can update music files" on storage.objects;
create policy "Admins can update music files" on storage.objects
for update to authenticated using (bucket_id = 'music' and public.is_music_admin())
with check (bucket_id = 'music' and public.is_music_admin());

drop policy if exists "Admins can delete music files" on storage.objects;
create policy "Admins can delete music files" on storage.objects
for delete to authenticated using (bucket_id = 'music' and public.is_music_admin());

-- After creating your Supabase Auth user, replace YOUR_AUTH_USER_UUID below
-- with that user's UUID, then run:
-- insert into public.admin_users(user_id) values ('YOUR_AUTH_USER_UUID');
