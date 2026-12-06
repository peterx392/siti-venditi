-- App per abbonati di Inordine, Dichiaro e Citato (stesso progetto Supabase).
-- Eseguila dopo 0001_init.sql, nel SQL Editor di Supabase. Tutte le letture e scritture passano dal server
-- con la chiave service role e sono sempre filtrate per account: RLS attiva e nessuna policy pubblica.

create extension if not exists pgcrypto;

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product text not null,
  user_id text not null,
  email text not null,
  company text,
  plan text,
  status text not null default 'none',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  settings jsonb default '{}'::jsonb,
  unique (product, user_id)
);
create index if not exists accounts_sub_idx on public.accounts (stripe_subscription_id);

create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  kind text not null
);
create index if not exists usage_events_idx on public.usage_events (account_id, kind, created_at);

-- ---------- Inordine ----------
create table if not exists public.io_catalog (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  code text not null,
  description text not null,
  unit text,
  pack text,
  keywords text
);
create index if not exists io_catalog_idx on public.io_catalog (account_id, code);

create table if not exists public.io_customers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  name text not null,
  email text,
  code text,
  notes text
);
create index if not exists io_customers_idx on public.io_customers (account_id);

create table if not exists public.io_aliases (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  customer_id uuid references public.io_customers (id) on delete cascade,
  phrase text not null,
  code text not null
);
create index if not exists io_aliases_idx on public.io_aliases (account_id, customer_id);

create table if not exists public.io_orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  customer_id uuid references public.io_customers (id) on delete set null,
  customer_name text,
  source text,
  reference text,
  delivery text,
  notes text,
  raw_excerpt text,
  status text not null default 'da_verificare',
  lines jsonb not null default '[]'::jsonb,
  corrections int not null default 0,
  confirmed_at timestamptz,
  exported_at timestamptz
);
create index if not exists io_orders_idx on public.io_orders (account_id, created_at desc);

-- ---------- Dichiaro ----------
create table if not exists public.dc_suppliers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  name text not null,
  email text,
  contact text
);
create index if not exists dc_suppliers_idx on public.dc_suppliers (account_id);

create table if not exists public.dc_articles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  account_id uuid not null references public.accounts (id) on delete cascade,
  code text not null,
  name text not null,
  supplier_id uuid references public.dc_suppliers (id) on delete set null,
  role text not null default 'da_capire',
  own_brand boolean not null default false,
  food_contact boolean not null default false,
  reusable boolean not null default false,
  components jsonb not null default '[]'::jsonb,
  checklist jsonb not null default '[]'::jsonb,
  completeness int not null default 0,
  summary text,
  share_token text unique,
  share_enabled boolean not null default false
);
create index if not exists dc_articles_idx on public.dc_articles (account_id, code);

create table if not exists public.dc_documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  article_id uuid not null references public.dc_articles (id) on delete cascade,
  name text not null,
  kind text,
  doc_date text,
  storage_path text,
  mime text,
  size int
);
create index if not exists dc_documents_idx on public.dc_documents (account_id, article_id);

create table if not exists public.dc_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  supplier_id uuid references public.dc_suppliers (id) on delete set null,
  article_ids jsonb not null default '[]'::jsonb,
  subject text not null,
  body text not null,
  status text not null default 'bozza',
  sent_at timestamptz,
  received_at timestamptz
);
create index if not exists dc_requests_idx on public.dc_requests (account_id, created_at desc);

-- File dei fascicoli (privati, letti dal server con link firmati a scadenza).
insert into storage.buckets (id, name, public) values ('fascicoli', 'fascicoli', false) on conflict (id) do nothing;

-- ---------- Citato ----------
create table if not exists public.ct_profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null unique references public.accounts (id) on delete cascade,
  business text not null,
  kind text not null default 'locale',
  city text,
  sector text,
  website text,
  description text,
  competitors jsonb not null default '[]'::jsonb,
  next_run_at timestamptz
);

create table if not exists public.ct_questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  text text not null,
  active boolean not null default true
);
create index if not exists ct_questions_idx on public.ct_questions (account_id);

create table if not exists public.ct_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  trigger text not null default 'manuale',
  status text not null default 'in_corso',
  questions jsonb not null default '[]'::jsonb,
  breakdown jsonb not null default '[]'::jsonb,
  tech jsonb,
  score int,
  engines jsonb not null default '[]'::jsonb,
  results jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  competitors jsonb not null default '[]'::jsonb,
  summary text
);
create index if not exists ct_runs_idx on public.ct_runs (account_id, created_at desc);

create table if not exists public.ct_actions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  run_id uuid references public.ct_runs (id) on delete set null,
  title text not null,
  detail text,
  impact text,
  done boolean not null default false
);
create index if not exists ct_actions_idx on public.ct_actions (account_id, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['accounts','usage_events','io_catalog','io_customers','io_aliases','io_orders',
    'dc_suppliers','dc_articles','dc_documents','dc_requests','ct_profiles','ct_questions','ct_runs','ct_actions']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
