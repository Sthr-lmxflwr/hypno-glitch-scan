-- Glitch Hypno Scan: execute once in Supabase Dashboard > SQL Editor.
-- The configured email receives admin only after signing up and confirming that email.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'reader' check (role in ('reader', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  cover_url text,
  genres text[] not null default '{}',
  work_type text not null default 'Mangá' check (work_type in ('Mangá', 'Manhwa', 'Manhua', 'Outro')),
  status text not null default 'Em andamento' check (status in ('Em andamento', 'Concluídos')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  chapter_number text not null,
  title text not null default '',
  published_at timestamptz not null default now(),
  created_by uuid not null references auth.users(id)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    lower(new.email),
    case when lower(new.email) = 'hypnoscanglitch@gmail.com' then 'admin' else 'reader' end
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

 drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.works enable row level security;
alter table public.chapters enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Published works are public" on public.works;
create policy "Published works are public" on public.works
for select to anon, authenticated using (status in ('Em andamento', 'Concluídos') or (select public.is_admin()));
drop policy if exists "Admins manage works" on public.works;
create policy "Admins manage works" on public.works
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Published chapters are public" on public.chapters;
create policy "Published chapters are public" on public.chapters
for select to anon, authenticated using (exists (
  select 1 from public.works w where w.id = work_id and (w.status in ('Em andamento', 'Concluídos') or (select public.is_admin()))
));
drop policy if exists "Admins manage chapters" on public.chapters;
create policy "Admins manage chapters" on public.chapters
for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.works, public.chapters to anon, authenticated;
grant insert, update, delete on public.works, public.chapters to authenticated;
grant select on public.profiles to authenticated;

-- Public cover images; only authenticated admins may upload/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 5242880, array['image/png','image/jpeg','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Cover images are public" on storage.objects;
create policy "Cover images are public" on storage.objects for select to anon, authenticated using (bucket_id = 'covers');
drop policy if exists "Admins upload covers" on storage.objects;
create policy "Admins upload covers" on storage.objects for insert to authenticated with check (bucket_id = 'covers' and (select public.is_admin()));
drop policy if exists "Admins update covers" on storage.objects;
create policy "Admins update covers" on storage.objects for update to authenticated using (bucket_id = 'covers' and (select public.is_admin())) with check (bucket_id = 'covers' and (select public.is_admin()));
drop policy if exists "Admins delete covers" on storage.objects;
create policy "Admins delete covers" on storage.objects for delete to authenticated using (bucket_id = 'covers' and (select public.is_admin()));
