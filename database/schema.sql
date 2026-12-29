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

create table if not exists user_roles (
  id bigserial primary key,
  email text unique not null,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  role_key text not null default 'pending' check (role_key in ('pending', 'warga', 'satpam', 'bendahara', 'admin_it', 'rt')),
  unit text references residents(unit) on delete set null,
  resident_type text check (resident_type in ('Pemilik', 'Penyewa')),
  linked_at timestamptz default now()
);

-- Aktifkan Row Level Security (RLS)
alter table residents enable row level security;
alter table ledger enable row level security;
alter table audit_logs enable row level security;
alter table user_roles enable row level security;

-- Pengguna yang sudah login hanya boleh membaca baris role/penautan miliknya sendiri
drop policy if exists "Users can read own role" on user_roles;
create policy "Users can read own role"
  on user_roles for select
  using (lower(auth.jwt() ->> 'email') = lower(email));
