begin;
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  request_key uuid unique not null,
  payload_hash text not null,
  client_hash text not null,
  payload jsonb not null,
  photos jsonb not null,
  notification_status text not null default 'pending',
  attempts integer not null default 0,
  next_attempt timestamptz not null default now(),
  first_attempt timestamptz
);
alter table public.inquiries enable row level security;
revoke all on public.inquiries from public, anon, authenticated;
create index if not exists inquiries_client_time on public.inquiries (client_hash, created_at);
create index if not exists inquiries_notification on public.inquiries (next_attempt) where notification_status in ('pending','failed','sending');

create or replace function public.submit_inquiry(p_key uuid, p_hash text, p_ip text, p_payload jsonb, p_photos jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare found_id uuid; found_hash text;
begin
  perform pg_advisory_xact_lock(hashtextextended('key:' || p_key::text, 0));
  select id, payload_hash into found_id, found_hash from public.inquiries where request_key = p_key;
  if found_id is not null then
    if found_hash <> p_hash then raise exception 'idempotency_conflict'; end if;
    return jsonb_build_object('id', found_id, 'duplicate', true);
  end if;
  perform pg_advisory_xact_lock(hashtextextended('ip:' || p_ip, 0));
  if (select count(*) from public.inquiries where client_hash = p_ip and created_at > now() - interval '15 minutes') >= 5
  then raise exception 'rate_limited'; end if;
  insert into public.inquiries (request_key,payload_hash,client_hash,payload,photos)
    values (p_key,p_hash,p_ip,p_payload,p_photos) returning id into found_id;
  return jsonb_build_object('id', found_id, 'duplicate', false);
end $$;

create or replace function public.claim_inquiry_notification(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare job public.inquiries;
begin
  update public.inquiries set notification_status='review_required'
    where notification_status in ('pending','failed','sending') and next_attempt <= now()
      and (attempts >= 6 or first_attempt < now() - interval '23 hours');
  update public.inquiries set notification_status='sending', attempts=attempts+1,
      first_attempt=coalesce(first_attempt, now()), next_attempt=now()+interval '2 minutes'
    where id=(select id from public.inquiries where (p_id is null or id=p_id)
      and notification_status in ('pending','failed','sending') and next_attempt <= now()
      order by next_attempt limit 1 for update skip locked)
    returning * into job;
  if job.id is null then return null; end if;
  return jsonb_build_object('id',job.id,'payload',job.payload,'attempt',job.attempts);
end $$;

create or replace function public.finish_inquiry_notification(p_id uuid, p_attempt integer, p_sent boolean)
returns jsonb language sql security definer set search_path = '' as $$
  update public.inquiries set notification_status = case when p_sent then 'sent' else 'failed' end,
    next_attempt=now()+make_interval(mins=>5*attempts)
    where id=p_id and attempts=p_attempt and notification_status='sending';
  select '{}'::jsonb;
$$;

create or replace function public.list_inquiries(p_offset integer)
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(v), '[]'::jsonb) from (
    select id, created_at, notification_status, payload, jsonb_array_length(photos) as photo_count
    from public.inquiries order by created_at desc, id desc limit 100 offset greatest(0,p_offset)
  ) v;
$$;

create or replace function public.get_inquiry_photo(p_id uuid,p_index integer)
returns jsonb language sql security definer set search_path = '' as $$
  select photos->p_index from public.inquiries where id=p_id and p_index between 0 and 2;
$$;

revoke all on function public.submit_inquiry(uuid,text,text,jsonb,jsonb), public.claim_inquiry_notification(uuid),
  public.finish_inquiry_notification(uuid,integer,boolean), public.list_inquiries(integer), public.get_inquiry_photo(uuid,integer)
  from public, anon, authenticated;
grant execute on function public.submit_inquiry(uuid,text,text,jsonb,jsonb), public.claim_inquiry_notification(uuid),
  public.finish_inquiry_notification(uuid,integer,boolean), public.list_inquiries(integer), public.get_inquiry_photo(uuid,integer)
  to service_role;
commit;
