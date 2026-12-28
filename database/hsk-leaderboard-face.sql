-- The ranking shows the picture a learner dressed up for the messages: each member may store the public id of their messages profile (24 hex characters, not a secret).
alter table hsk_rank_private_v1.members add column if not exists chat_uid text check (chat_uid ~ '^[0-9a-f]{24}$');
create or replace function hsk_rank_private_v1.set_face(p_uid text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if p_uid is null or p_uid !~ '^[0-9a-f]{24}$' then raise exception 'Invalid id'; end if;
 update hsk_rank_private_v1.members set chat_uid=p_uid where user_id=auth.uid();
 return found;
end $$;
create or replace function hsk_rank_private_v1.read_rank(p_period text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); start_at timestamptz; result jsonb;
begin
 if uid is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required'; end if;
 if p_period not in ('all','week') or p_period is null then raise exception 'Invalid period'; end if;
 start_at:=case when p_period='week' then date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh' else '-infinity'::timestamptz end;
 with totals as (
  select m.user_id,m.display_name,m.chat_uid,coalesce(sum(e.xp),0)::bigint as xp
  from hsk_rank_private_v1.members m left join hsk_rank_private_v1.events e on e.user_id=m.user_id and e.created_at>=start_at
  where m.joined group by m.user_id,m.display_name,m.chat_uid
 ), ranked as (
  select *,rank() over(order by xp desc) as position from totals
 ), top_rows as (
  select position,display_name,xp,chat_uid as u,user_id=uid as is_me from ranked order by position,display_name,user_id limit 100
 )
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(t) order by t.position,t.display_name) from top_rows t),'[]'::jsonb),
 'total',(select count(*) from ranked),
 'me',(select jsonb_build_object('position',position,'display_name',display_name,'xp',xp,'u',chat_uid) from ranked where user_id=uid)) into result;
 return result;
end $$;
revoke all on function hsk_rank_private_v1.set_face(text) from public, anon, authenticated;
grant execute on function hsk_rank_private_v1.set_face(text) to authenticated;
create or replace function public.hsk_rank_face_v1(p_uid text)
returns boolean language sql security invoker set search_path='' as $$ select hsk_rank_private_v1.set_face(p_uid) $$;
revoke all on function public.hsk_rank_face_v1(text) from public, anon, authenticated;
grant execute on function public.hsk_rank_face_v1(text) to authenticated;
notify pgrst,'reload schema';
