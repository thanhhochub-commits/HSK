-- HSK Duck V21: opt-in account leaderboard; no email or user UUID returned.
-- Client XP events are bounded and deduplicated, but not server-verified answers.
begin;
create schema if not exists hsk_rank_private_v1;
revoke all on schema hsk_rank_private_v1 from public, anon, authenticated;
grant usage on schema hsk_rank_private_v1 to authenticated;
create table if not exists hsk_rank_private_v1.members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 2 and 35),
 joined boolean not null default true,
 joined_at timestamptz not null default now()
);
create table if not exists hsk_rank_private_v1.events (
 user_id uuid not null references hsk_rank_private_v1.members(user_id) on delete cascade,
 event_id uuid not null,
 xp integer not null check (xp between 1 and 1000),
 created_at timestamptz not null default now(),
 primary key(user_id,event_id)
);
create index if not exists hsk_rank_events_time on hsk_rank_private_v1.events(user_id,created_at);
alter table hsk_rank_private_v1.members enable row level security;
alter table hsk_rank_private_v1.events enable row level security;
revoke all on all tables in schema hsk_rank_private_v1 from public, anon, authenticated;

create or replace function hsk_rank_private_v1.join_rank(p_name text,p_join boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); clean text:=btrim(coalesce(p_name,''));
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if p_join then
  if char_length(clean) not between 2 and 35 or clean ~ '[[:cntrl:]@]' then raise exception 'Invalid display name'; end if;
  insert into hsk_rank_private_v1.members(user_id,display_name,joined) values(uid,clean,true)
  on conflict(user_id) do update set display_name=excluded.display_name,joined=true;
 else
  update hsk_rank_private_v1.members set joined=false where user_id=uid;
 end if;
 return true;
end $$;

create or replace function hsk_rank_private_v1.add_xp(p_event uuid,p_xp integer)
returns integer language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); active boolean; used integer; awarded integer;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if p_event is null or p_xp is null or p_xp not between 1 and 1000 then raise exception 'Invalid event'; end if;
 select joined into active from hsk_rank_private_v1.members where user_id=uid for update;
 if active is distinct from true then return 0; end if;
 if exists(select 1 from hsk_rank_private_v1.events where user_id=uid and event_id=p_event) then return 0; end if;
 select coalesce(sum(xp),0)::int into used from hsk_rank_private_v1.events
 where user_id=uid and created_at >= (date_trunc('day',now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh');
 awarded:=greatest(0,least(p_xp,1000-used));
 if awarded>0 then insert into hsk_rank_private_v1.events(user_id,event_id,xp) values(uid,p_event,awarded); end if;
 return awarded;
end $$;

create or replace function hsk_rank_private_v1.read_rank(p_period text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); start_at timestamptz; result jsonb;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if p_period not in ('all','week') or p_period is null then raise exception 'Invalid period'; end if;
 start_at:=case when p_period='week' then date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh' else '-infinity'::timestamptz end;
 with totals as (
  select m.user_id,m.display_name,coalesce(sum(e.xp),0)::bigint as xp
  from hsk_rank_private_v1.members m left join hsk_rank_private_v1.events e on e.user_id=m.user_id and e.created_at>=start_at
  where m.joined group by m.user_id,m.display_name
 ), ranked as (
  select *,rank() over(order by xp desc) as position from totals
 ), top_rows as (
  select position,display_name,xp,user_id=uid as is_me from ranked order by position,display_name,user_id limit 100
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(t) order by t.position,t.display_name) from top_rows t),'[]'::jsonb),
 'total',(select count(*) from ranked),
 'me',(select jsonb_build_object('position',position,'display_name',display_name,'xp',xp) from ranked where user_id=uid)) into result;
 return result;
end $$;
revoke all on all functions in schema hsk_rank_private_v1 from public, anon, authenticated;
grant execute on function hsk_rank_private_v1.join_rank(text,boolean),hsk_rank_private_v1.add_xp(uuid,integer),hsk_rank_private_v1.read_rank(text) to authenticated;

create or replace function public.hsk_rank_join_v1(p_name text,p_join boolean)
returns boolean language sql security invoker set search_path='' as $$ select hsk_rank_private_v1.join_rank(p_name,p_join) $$;
create or replace function public.hsk_rank_add_xp_v1(p_event uuid,p_xp integer)
returns integer language sql security invoker set search_path='' as $$ select hsk_rank_private_v1.add_xp(p_event,p_xp) $$;
create or replace function public.hsk_rank_read_v1(p_period text)
returns jsonb language sql stable security invoker set search_path='' as $$ select hsk_rank_private_v1.read_rank(p_period) $$;
revoke all on function public.hsk_rank_join_v1(text,boolean),public.hsk_rank_add_xp_v1(uuid,integer),public.hsk_rank_read_v1(text) from public, anon, authenticated;
grant execute on function public.hsk_rank_join_v1(text,boolean),public.hsk_rank_add_xp_v1(uuid,integer),public.hsk_rank_read_v1(text) to authenticated;
notify pgrst,'reload schema';
commit;
