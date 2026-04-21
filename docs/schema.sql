-- FocusCompanion: схема Supabase (выполнять в SQL Editor / миграции)
-- ref: .cursor/rules/06-database-schema.mdc

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_microstep text,
  stuck_count int not null default 0
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);

alter table public.tasks enable row level security;

drop policy if exists "Users read own tasks" on public.tasks;
create policy "Users read own tasks" on public.tasks
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own tasks" on public.tasks;
create policy "Users insert own tasks" on public.tasks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own tasks" on public.tasks;
create policy "Users update own tasks" on public.tasks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own tasks" on public.tasks;
create policy "Users delete own tasks" on public.tasks
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- sos_sessions
-- ---------------------------------------------------------------------------
create table if not exists public.sos_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  raw_input text,
  claude_response text,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists sos_sessions_user_id_idx on public.sos_sessions (user_id);

alter table public.sos_sessions enable row level security;

drop policy if exists "Users read own sos_sessions" on public.sos_sessions;
create policy "Users read own sos_sessions" on public.sos_sessions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own sos_sessions" on public.sos_sessions;
create policy "Users insert own sos_sessions" on public.sos_sessions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own sos_sessions" on public.sos_sessions;
create policy "Users update own sos_sessions" on public.sos_sessions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own sos_sessions" on public.sos_sessions;
create policy "Users delete own sos_sessions" on public.sos_sessions
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- brain_dumps
-- ---------------------------------------------------------------------------
create table if not exists public.brain_dumps (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  raw_text text,
  parsed_tasks jsonb,
  shown_tasks uuid[],
  created_at timestamptz not null default now()
);

create index if not exists brain_dumps_user_id_idx on public.brain_dumps (user_id);

alter table public.brain_dumps enable row level security;

drop policy if exists "Users read own brain_dumps" on public.brain_dumps;
create policy "Users read own brain_dumps" on public.brain_dumps
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own brain_dumps" on public.brain_dumps;
create policy "Users insert own brain_dumps" on public.brain_dumps
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own brain_dumps" on public.brain_dumps;
create policy "Users update own brain_dumps" on public.brain_dumps
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own brain_dumps" on public.brain_dumps;
create policy "Users delete own brain_dumps" on public.brain_dumps
  for delete
  to authenticated
  using (auth.uid() = user_id);
