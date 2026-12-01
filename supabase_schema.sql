-- ============================================================
-- CAR SHOWROOM — SUPABASE SCHEMA
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- ============================================================

-- ---------- 1. PROFILES (linked to auth.users) ----------
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    email text,
    is_admin boolean not null default false,
    created_at timestamptz default now() not null
);

-- Auto-create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    insert into public.profiles (id, email, full_name)
    values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- ---------- 2. CARS ----------
create table if not exists public.cars (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,
    title text not null,
    make text not null,
    model text not null,
    year integer not null,
    price numeric not null,
    mileage integer not null,
    fuel text not null default 'Petrol',
    transmission text not null default 'Automatic',
    color text not null default '',
    vin text,
    description text,
    features text[] default '{}',
    status text not null default 'available' check (status in ('available','reserved','sold')),
    images text[] not null default '{}',
    featured boolean not null default false
);

create index if not exists cars_make_idx on public.cars (make);
create index if not exists cars_status_idx on public.cars (status);
create index if not exists cars_price_idx on public.cars (price);

-- ---------- 3. INQUIRIES ----------
create table if not exists public.inquiries (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,
    car_id uuid references public.cars(id) on delete set null,
    name text not null,
    email text not null,
    phone text not null,
    message text not null,
    status text not null default 'unread' check (status in ('unread','contacted','archived'))
);

create index if not exists inquiries_car_idx on public.inquiries (car_id);
create index if not exists inquiries_status_idx on public.inquiries (status);

-- ---------- 4. ADMIN HELPER (security definer so RLS doesn't recurse) ----------
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
    select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ---------- 5. ROW LEVEL SECURITY ----------
alter table public.cars enable row level security;
alter table public.inquiries enable row level security;
alter table public.profiles enable row level security;

-- cars: public read, admin write
drop policy if exists "cars_public_read" on public.cars;
create policy "cars_public_read" on public.cars for select using (true);

drop policy if exists "cars_admin_write" on public.cars;
create policy "cars_admin_write" on public.cars
    for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- inquiries: public insert, admin read/update/delete
drop policy if exists "inquiries_public_insert" on public.inquiries;
create policy "inquiries_public_insert" on public.inquiries
    for insert with check (true);

drop policy if exists "inquiries_admin_manage" on public.inquiries;
create policy "inquiries_admin_manage" on public.inquiries
    for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- profiles: user can read own; admin can manage.
drop policy if exists "profile_read_own" on public.profiles;
create policy "profile_read_own" on public.profiles
    for select using (id = auth.uid() or public.is_admin());

-- Users may update their own row, but is_admin can never be flipped
-- to true through RLS — promotion happens only as a superuser
-- (section 10), so a signed-in user cannot self-elevate to admin.
drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles
    for update to authenticated
    using (id = auth.uid())
    with check (id = auth.uid() and is_admin = false);

-- ---------- 6. STORAGE BUCKET ----------
insert into storage.buckets (id, name, public)
values ('car-images', 'car-images', true)
on conflict (id) do nothing;

drop policy if exists "car_images_public_read" on storage.objects;
create policy "car_images_public_read" on storage.objects for select
    using (bucket_id = 'car-images');

drop policy if exists "car_images_admin_insert" on storage.objects;
create policy "car_images_admin_insert" on storage.objects for insert
    to authenticated with check (bucket_id = 'car-images' and public.is_admin());

drop policy if exists "car_images_admin_delete" on storage.objects;
create policy "car_images_admin_delete" on storage.objects for delete
    using (bucket_id = 'car-images' and public.is_admin());

-- ---------- 7. GRANTS ----------
-- RLS controls *row* access, but Postgres still requires table-level
-- privileges. Tables created in the Supabase dashboard get these granted to
-- anon/authenticated/service_role automatically; tables created by running
-- raw SQL in the SQL editor only get grants to the owner role — so an
-- anon/authenticated query then fails with "permission denied for table X"
-- before RLS is even consulted. Grant explicitly (RLS enforces the actual
-- per-row rules). Safe and idempotent to re-run.
grant usage on schema public to anon, authenticated, service_role;

grant all on public.cars to anon, authenticated, service_role;
grant all on public.inquiries to anon, authenticated, service_role;
grant all on public.profiles to anon, authenticated, service_role;
grant all on public.dealer_settings to anon, authenticated, service_role;

grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.handle_new_user() to authenticated;

-- ---------- 8. FEATURED FLEET FLAG (Phase 2: featured-car management) ----------
-- Adds the optional `featured` column to databases created before it was part
-- of the CREATE TABLE above. No-op on fresh databases. Safe to re-run.
alter table public.cars
    add column if not exists featured boolean not null default false;

-- ---------- 9. DEALER SETTINGS (singleton row, id must be 1) ----------
create table if not exists public.dealer_settings (
    id integer primary key check (id = 1),
    dealership_name text not null default 'Apex Motors',
    phone text not null default '',
    whatsapp text not null default '',
    email text not null default '',
    address text not null default '',
    hours text not null default '',
    updated_at timestamptz default now() not null
);

-- Seed the singleton row if missing (never touches existing settings)
insert into public.dealer_settings (id)
values (1)
on conflict (id) do nothing;

create or replace function public.set_dealer_settings_updated_at()
returns trigger language plpgsql as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists dealer_settings_updated_at_trg on public.dealer_settings;
create trigger dealer_settings_updated_at_trg
    before update on public.dealer_settings
    for each row execute procedure public.set_dealer_settings_updated_at();

alter table public.dealer_settings enable row level security;

-- dealer_settings: public read (showroom contact details), admin write
drop policy if exists "dealer_settings_public_read" on public.dealer_settings;
create policy "dealer_settings_public_read" on public.dealer_settings
    for select using (true);

drop policy if exists "dealer_settings_admin_write" on public.dealer_settings;
create policy "dealer_settings_admin_write" on public.dealer_settings
    for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- 10. PROMOTING AN ADMIN (run manually, not part of this script) ----------
-- 1. Create the admin account: Supabase Dashboard -> Authentication -> Users
--    (or sign up through the app, which auto-creates the profile row via
--    the on_auth_user_created trigger).
-- 2. In the Supabase SQL editor (runs as a superuser, so RLS is bypassed):
--      update public.profiles set is_admin = true where email = 'you@example.com';
