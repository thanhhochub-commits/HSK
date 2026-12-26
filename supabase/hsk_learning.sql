-- The learner's data kept in the account (hsk-account-v1.js): one row per learner, readable and writable by that learner only.
-- rev guards against two devices saving at the same moment: an update names the rev it has read.
create table if not exists public.hsk_learning (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 4000000),
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.hsk_learning enable row level security;
revoke all on public.hsk_learning from anon, authenticated;
grant select, insert, update on public.hsk_learning to authenticated;

create policy "hsk_learning own row: read" on public.hsk_learning for select to authenticated using ((select auth.uid()) = user_id);
create policy "hsk_learning own row: add" on public.hsk_learning for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "hsk_learning own row: change" on public.hsk_learning for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create or replace function public.hsk_learning_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create or replace trigger hsk_learning_touch before update on public.hsk_learning for each row execute function public.hsk_learning_touch();
