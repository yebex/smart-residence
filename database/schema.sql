-- Skema awal PostgreSQL untuk Supabase (Free Tier)

create table if not exists residents (
  unit text primary key,
  block text not null,
  name text not null,
  nik text not null,
  occupancy text default 'Pemilik',
  ipkl integer default 150000,
  ipl integer default 100000,
  unique_code integer not null unique,
  paid boolean default false,
  ktp_file text,
  kk_file text,
  updated_at timestamptz default now()
);

create table if not exists ledger (
  id text primary key,
  created_at timestamptz default now(),
  description text not null,
  amount integer not null,
  tx_type text check (tx_type in ('in', 'out')),
  method text not null,
  ref_code text unique not null,
  receipt_hash text unique
);

create table if not exists audit_logs (
  id bigserial primary key,
  created_at timestamptz default now(),
  actor text not null,
  action text not null
);

-- Aktifkan Row Level Security (RLS)
alter table residents enable row level security;
alter table ledger enable row level security;
alter table audit_logs enable row level security;
