-- Tabelle condivise dai tre siti (inordine, dichiaro, citato).
-- Eseguila una volta nel SQL Editor di Supabase, oppure con `supabase db push`.
-- Le scritture avvengono solo lato server con la chiave service role: RLS attiva e nessuna policy pubblica.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product text not null,
  name text not null,
  email text not null,
  company text not null,
  phone text,
  topic text,
  message text,
  page text,
  consent boolean not null default false,
  ip_hash text,
  status text not null default 'nuovo'
);

create index if not exists leads_product_created_idx on public.leads (product, created_at desc);

create table if not exists public.demo_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product text not null,
  ip_hash text not null,
  email text,
  input_summary text,
  result jsonb
);

create index if not exists demo_runs_limit_idx on public.demo_runs (product, ip_hash, created_at desc);

alter table public.leads enable row level security;
alter table public.demo_runs enable row level security;

-- Vista comoda per il lavoro commerciale: lead e demo con email, per prodotto.
create or replace view public.pipeline with (security_invoker = true) as
select 'lead' as kind, product, created_at, email, company as label, topic as detail
from public.leads
union all
select 'demo' as kind, product, created_at, email, input_summary as label, null as detail
from public.demo_runs
where email is not null;
