\set ON_ERROR_STOP on
begin;
do $$
declare
  ref jsonb;
  repeat_ref jsonb;
  job jsonb;
  id uuid;
  test_ip text := 'synthetic-test';
begin
  ref := public.submit_inquiry('00000000-0000-4000-8000-000000000001','hash1',test_ip,'{"name":"SYNTHETIC QA"}','[{"data":"AA=="}]');
  id := (ref->>'id')::uuid;
  repeat_ref := public.submit_inquiry('00000000-0000-4000-8000-000000000001','hash1',test_ip,'{}','[]');
  if repeat_ref->>'id' <> id::text or repeat_ref->>'duplicate' <> 'true' then raise exception 'Idempotency failed'; end if;
  begin
    perform public.submit_inquiry('00000000-0000-4000-8000-000000000001','changed',test_ip,'{}','[]');
    raise exception 'Expected conflict';
  exception when raise_exception then
    if sqlerrm <> 'idempotency_conflict' then raise; end if;
  end;
  job := public.claim_inquiry_notification(id);
  if job->>'id' <> id::text then raise exception 'No durable notification'; end if;
  if public.claim_inquiry_notification(id) is not null then raise exception 'Lease can be claimed twice'; end if;
  perform public.finish_inquiry_notification(id,1,false);
  if not exists (select 1 from public.inquiries i where i.id=(ref->>'id')::uuid and notification_status='failed') then raise exception 'Failure lost saved inquiry'; end if;
  if public.get_inquiry_photo(id,0)->>'data' <> 'AA==' then raise exception 'Photo missing'; end if;
  if has_function_privilege('anon','public.list_inquiries(integer)','execute') then raise exception 'Anonymous export access'; end if;
  for i in 1..4 loop
    perform public.submit_inquiry(gen_random_uuid(),'additional',test_ip,'{}','[]');
  end loop;
  begin
    perform public.submit_inquiry(gen_random_uuid(),'excess',test_ip,'{}','[]');
    raise exception 'Expected rate limiting';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise; end if;
  end;
end $$;
rollback;
