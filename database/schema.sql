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
  role_key text not null default 'pending' check (role_key in ('pending', 'warga', 'karyawan', 'satpam', 'bendahara', 'admin_it', 'rt')),
  unit text references residents(unit) on delete set null,
  resident_type text check (resident_type in ('Pemilik', 'Penyewa')),
  linked_at timestamptz default now()
);

create table if not exists registration_requests (
  id bigserial primary key,
  email text not null,
  auth_user_id uuid references auth.users(id) on delete set null,
  reg_type text not null check (reg_type in ('warga', 'karyawan')),
  full_name text not null,
  block text,
  unit text,
  nik text,
  occupancy text,
  ktp_file text,
  division text,
  admin_it_approved boolean default false,
  rt_approved boolean default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Aktifkan Row Level Security (RLS)
alter table residents enable row level security;
alter table ledger enable row level security;
alter table audit_logs enable row level security;
alter table user_roles enable row level security;
alter table registration_requests enable row level security;

-- Pengguna yang sudah login hanya boleh membaca baris role/penautan miliknya sendiri
drop policy if exists "Users can read own role" on user_roles;
create policy "Users can read own role"
  on user_roles for select
  using (lower(auth.jwt() ->> 'email') = lower(email));

-- Pendaftaran akun baru: user boleh insert & melihat pengajuan miliknya sendiri
drop policy if exists "Users can read own registration" on registration_requests;
create policy "Users can read own registration"
  on registration_requests for select
  using (
    lower(auth.jwt() ->> 'email') = lower(email)
    or exists (
      select 1 from user_roles ur
      where lower(ur.email) = lower(auth.jwt() ->> 'email')
        and ur.role_key in ('admin_it', 'rt')
    )
  );

drop policy if exists "Users can insert own registration" on registration_requests;
create policy "Users can insert own registration"
  on registration_requests for insert
  with check (lower(auth.jwt() ->> 'email') = lower(email));

drop policy if exists "Admin IT and RT can approve registrations" on registration_requests;
create policy "Admin IT and RT can approve registrations"
  on registration_requests for update
  using (
    exists (
      select 1 from user_roles ur
      where lower(ur.email) = lower(auth.jwt() ->> 'email')
        and ur.role_key in ('admin_it', 'rt')
    )
  );
