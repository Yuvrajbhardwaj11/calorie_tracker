create table if not exists public.daily_records (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and pg_column_size(snapshot) <= 262144),
  primary key (user_id, day)
);

alter table public.daily_records enable row level security;
revoke all on public.daily_records from anon;
grant select, insert, update on public.daily_records to authenticated;

drop policy if exists "Read own daily records" on public.daily_records;
create policy "Read own daily records" on public.daily_records
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Insert own daily records" on public.daily_records;
create policy "Insert own daily records" on public.daily_records
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own daily records" on public.daily_records;
create policy "Update own daily records" on public.daily_records
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
