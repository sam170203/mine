-- Our Little Space: full database schema (Supabase / Postgres)
-- Applied as three migrations: init_schema, someday_and_settings, birthdays

-- ========== 1. init_schema ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null unique check (role in ('her','him')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare r text := new.raw_user_meta_data->>'role';
begin
  if (select count(*) from public.profiles) >= 2 then
    raise exception 'This space already has two people';
  end if;
  if r not in ('her','him') then raise exception 'Invalid role'; end if;
  insert into public.profiles(id, name, role)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'name',''), r), r);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid());
$$;

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 5000),
  mood text,
  want_reply boolean not null default false,
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text check (length(body) <= 2000),
  emoji text,
  created_at timestamptz not null default now()
);

create table public.cycle_logs (
  id uuid primary key default gen_random_uuid(),
  start_date date not null unique,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.sos (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null,
  note text check (length(note) <= 500),
  seen boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_date date not null,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  unique (question_date, author)
);

create table public.love_notes (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create or replace function public.has_answered(d date)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.answers where question_date = d and author = auth.uid());
$$;

create or replace function public.entry_visible(e uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.entries where id = e and (not is_private or author = auth.uid()));
$$;

alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.replies enable row level security;
alter table public.cycle_logs enable row level security;
alter table public.sos enable row level security;
alter table public.answers enable row level security;
alter table public.love_notes enable row level security;

create policy "members read profiles" on public.profiles for select to authenticated using (public.is_member());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "read entries" on public.entries for select to authenticated
  using (public.is_member() and (not is_private or author = auth.uid()));
create policy "write own entries" on public.entries for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update own entries" on public.entries for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "delete own entries" on public.entries for delete to authenticated using (author = auth.uid());

create policy "read replies" on public.replies for select to authenticated using (public.is_member() and public.entry_visible(entry_id));
create policy "write replies" on public.replies for insert to authenticated with check (public.is_member() and author = auth.uid() and public.entry_visible(entry_id));
create policy "delete own replies" on public.replies for delete to authenticated using (author = auth.uid());

create policy "read cycle" on public.cycle_logs for select to authenticated using (public.is_member());
create policy "her logs cycle" on public.cycle_logs for insert to authenticated
  with check (author = auth.uid() and exists(select 1 from public.profiles where id = auth.uid() and role = 'her'));
create policy "her deletes cycle" on public.cycle_logs for delete to authenticated using (author = auth.uid());

create policy "read sos" on public.sos for select to authenticated using (public.is_member());
create policy "send sos" on public.sos for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "mark sos seen" on public.sos for update to authenticated using (public.is_member() and author <> auth.uid()) with check (public.is_member());

create policy "read answers" on public.answers for select to authenticated
  using (public.is_member() and (author = auth.uid() or public.has_answered(question_date)));
create policy "write answers" on public.answers for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "edit own answers" on public.answers for update to authenticated using (author = auth.uid()) with check (author = auth.uid());

create policy "read notes" on public.love_notes for select to authenticated using (public.is_member());
create policy "write notes" on public.love_notes for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "delete own notes" on public.love_notes for delete to authenticated using (author = auth.uid());

revoke execute on function public.handle_new_user() from public, anon, authenticated;

alter publication supabase_realtime add table public.entries, public.replies, public.sos, public.answers, public.cycle_logs, public.love_notes;

-- ========== 2. someday_and_settings ==========
create table public.someday (
  id uuid primary key default gen_random_uuid(),
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  category text not null check (category in ('date','cafe','song','place')),
  title text not null check (length(title) between 1 and 200),
  note text check (length(note) <= 500),
  done_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.someday enable row level security;
create policy "read someday" on public.someday for select to authenticated using (public.is_member());
create policy "add someday" on public.someday for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "update someday" on public.someday for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "delete own someday" on public.someday for delete to authenticated using (author = auth.uid());

create table public.space_settings (
  id int primary key default 1 check (id = 1),
  together_since date,
  updated_at timestamptz not null default now()
);
insert into public.space_settings(id) values (1);
alter table public.space_settings enable row level security;
create policy "read settings" on public.space_settings for select to authenticated using (public.is_member());
create policy "update settings" on public.space_settings for update to authenticated using (public.is_member()) with check (public.is_member());

alter publication supabase_realtime add table public.someday, public.space_settings;

-- ========== 3. birthdays ==========
alter table public.space_settings
  add column her_birthday text check (her_birthday ~ '^\d{2}-\d{2}$'),
  add column him_birthday text check (him_birthday ~ '^\d{2}-\d{2}$');

-- ========== 4. moods_likes_letters_reasons_comfort_photos ==========
-- moods (daily flower), likes + like_marks (his private "got it"), letters + letter_bodies (sealed until opened via open_letter()),
-- reasons (one revealed per day via reveal_reason()), comfort kit, photos + private 'photos' storage bucket.
-- See the Supabase migration of the same name for the full SQL.

-- ========== 5. period_length ==========
alter table public.space_settings add column period_len int not null default 5 check (period_len between 2 and 10);
