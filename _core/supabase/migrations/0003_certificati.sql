-- Inordine · Certificati ai clienti: da chi hai comprato cosa, i documenti dei prodotti e gli invii ai clienti.
-- Eseguila dopo 0002_app.sql, nel SQL Editor di Supabase (stesso progetto delle tre app). Solo tabelle nuove:
-- non tocca quelle esistenti. Letture e scritture passano dal server con la chiave service role, filtrate per account.

-- Fornitori (si creano da soli importando gli acquisti).
create table if not exists public.io_suppliers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  name text not null,
  email text
);
create index if not exists io_suppliers_idx on public.io_suppliers (account_id);

-- Righe di acquisto esportate dal gestionale: codice articolo, fornitore, data, documento, lotto.
create table if not exists public.io_purchases (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  supplier_id uuid references public.io_suppliers (id) on delete cascade,
  code text not null,
  description text,
  purchase_date text,
  doc_ref text,
  lot text
);
create index if not exists io_purchases_idx on public.io_purchases (account_id, code);

-- Documenti dei prodotti: schede tecniche, schede di sicurezza, dichiarazioni, certificati.
-- code nullo = documento del fornitore valido per tutti i suoi prodotti (es. certificato ISO 9001).
create table if not exists public.io_documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  supplier_id uuid references public.io_suppliers (id) on delete set null,
  code text,
  kind text not null default 'altro',
  name text not null,
  storage_path text,
  mime text,
  size int,
  valid_until text,
  replaced_by uuid
);
create index if not exists io_documents_idx on public.io_documents (account_id, code);

-- Invii ai clienti: cosa è stato preparato o mandato, con il link in sola lettura per il cliente.
create table if not exists public.io_dispatches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  customer_id uuid references public.io_customers (id) on delete cascade,
  token text not null unique,
  items jsonb not null default '[]'::jsonb,
  document_ids jsonb not null default '[]'::jsonb,
  subject text,
  body text,
  show_supplier boolean not null default false,
  status text not null default 'preparato',
  sent_at timestamptz,
  expires_at timestamptz,
  revoked boolean not null default false
);
create index if not exists io_dispatches_idx on public.io_dispatches (account_id, customer_id, created_at desc);

-- File dei documenti (privati, letti dal server con link firmati a scadenza).
insert into storage.buckets (id, name, public) values ('certificati', 'certificati', false) on conflict (id) do nothing;

do $$
declare t text;
begin
  foreach t in array array['io_suppliers','io_purchases','io_documents','io_dispatches']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
