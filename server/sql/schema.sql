create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text,
  display_name text,
  google_id text,
  role text not null default 'observer',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists observations (
  id uuid primary key default gen_random_uuid(),
  observer_id uuid not null references users(id) on delete cascade,
  teacher_id uuid not null references users(id) on delete cascade,
  notes text,
  rating int,
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Allowlisted domain users table (optional) can reuse users with is_active=true
