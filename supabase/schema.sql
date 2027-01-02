-- INTERVAL Restaurant — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this entire script inside your Supabase Dashboard -> SQL Editor -> New Query.

-- 1. Guest Profiles (optional metadata linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Table Reservations
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  reference text not null unique,
  guest_name text not null,
  phone text not null,
  email text,
  reservation_date date not null,
  time_slot text not null,
  guests integer not null check (guests >= 1 and guests <= 20),
  seating text not null,
  occasion text,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.reservations enable row level security;

drop policy if exists "Users can view own reservations" on public.reservations;
create policy "Users can view own reservations"
  on public.reservations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own reservations" on public.reservations;
create policy "Users can create own reservations"
  on public.reservations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own reservations" on public.reservations;
create policy "Users can delete own reservations"
  on public.reservations for delete
  using (auth.uid() = user_id);

-- 3. Food Orders (Dine-In & Takeaway)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  order_number text not null unique,
  mode text not null check (mode in ('Dine-In', 'Takeaway')),
  table_or_name text not null,
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  gst integer not null check (gst >= 0),
  total integer not null check (total >= 0),
  notes text,
  status text not null default 'Preparing',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own orders" on public.orders;
create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

-- Useful indexes for fast user history queries
create index if not exists reservations_user_created_idx
  on public.reservations (user_id, created_at desc);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);

-- Required table privileges for signed-in users (row access remains restricted by RLS policies above)
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.reservations to authenticated;
grant select, insert on public.orders to authenticated;
