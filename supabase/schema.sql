-- Inside Balochistan: visit tracking.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Only the server (Vercel function, using the secret key) can read or write this data.

create table if not exists public.visits (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  visitor_id  text,              -- random id kept in the visitor's browser (localStorage)
  session_id  text,              -- random id per browser tab session
  ip_hash     text,              -- salted SHA-256 of the IP; the raw IP is never stored
  country     text,              -- ISO code, e.g. PK
  region      text,              -- region/province code, e.g. BA
  city        text,
  latitude    double precision,  -- approximate (city-level), from Vercel
  longitude   double precision,
  timezone    text,
  path        text,
  referrer    text,
  user_agent  text,
  device      text,              -- mobile | tablet | desktop
  language    text,
  screen      text,              -- e.g. 1920x1080
  viewport    text
);

create index if not exists visits_created_at_idx on public.visits (created_at desc);
create index if not exists visits_visitor_id_idx on public.visits (visitor_id);
create index if not exists visits_country_idx    on public.visits (country);

-- RLS on with no policies: the public (anon) key can do nothing. The secret key bypasses RLS.
alter table public.visits enable row level security;
revoke all on table public.visits from anon, authenticated;

-- Totals shown on the site.
create or replace function public.visit_stats()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'visits',   count(*),
    'visitors', count(distinct visitor_id)
  )
  from public.visits;
$$;

-- Insert one visit and return the new totals in a single round trip.
create or replace function public.record_visit(v jsonb)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.visits (
    visitor_id, session_id, ip_hash, country, region, city, latitude, longitude,
    timezone, path, referrer, user_agent, device, language, screen, viewport
  ) values (
    v->>'visitor_id', v->>'session_id', v->>'ip_hash', v->>'country', v->>'region', v->>'city',
    nullif(v->>'latitude', '')::double precision, nullif(v->>'longitude', '')::double precision,
    v->>'timezone', v->>'path', v->>'referrer', v->>'user_agent', v->>'device',
    v->>'language', v->>'screen', v->>'viewport'
  );
  return public.visit_stats();
end;
$$;

revoke all on function public.visit_stats()        from public, anon, authenticated;
revoke all on function public.record_visit(jsonb)  from public, anon, authenticated;
grant execute on function public.visit_stats()       to service_role;
grant execute on function public.record_visit(jsonb) to service_role;

-- Handy queries for later:
--   select country, region, city, count(*) from visits group by 1,2,3 order by 4 desc;
--   select date_trunc('day', created_at) as day, count(*) from visits group by 1 order by 1 desc;
