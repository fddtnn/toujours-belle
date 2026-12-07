-- Toujours Belle - orders and live baskets
--
-- Run this once in the Supabase SQL editor. It is safe to re-run.
--
-- The shop is a static site, so the browser writes here directly with the
-- anon key. That means two rules have to hold at the same time:
--   * a visitor may INSERT her own order and keep her own basket up to date,
--   * nobody may READ any of it except the shop.
-- Both are enforced here, not in the page: row-level security is the only
-- thing standing between a customer's address and the open internet.

-- ---------------------------------------------------------------- admins
create table if not exists public.admins (
  email text primary key,
  added_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- No policy at all: the table is readable only through the helper below,
-- which runs as its owner.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  city text not null,
  address text not null,
  note text not null default '',
  total numeric not null,
  currency text not null default 'TND',
  lang text not null default 'fr',
  -- [{ id, name, image, options: [], qty, unitPrice }]
  lines jsonb not null,
  emailed boolean not null default false,
  -- the shop's own working state, never written by the browser
  status text not null default 'new',
  shop_note text not null default ''
);

create index if not exists orders_created_idx on public.orders (created_at desc);

alter table public.orders enable row level security;

drop policy if exists "anyone may place an order" on public.orders;
create policy "anyone may place an order"
  on public.orders for insert
  to anon, authenticated
  with check (
    length(name) between 1 and 120
    and length(phone) between 4 and 40
    and length(city) <= 120
    and length(address) <= 400
    and length(note) <= 2000
    and total >= 0
    and jsonb_typeof(lines) = 'array'
    and jsonb_array_length(lines) between 1 and 60
    -- the shop's own columns must start at their defaults
    and status = 'new'
    and shop_note = ''
  );

drop policy if exists "only the shop reads orders" on public.orders;
create policy "only the shop reads orders"
  on public.orders for select
  to authenticated
  using (public.is_admin());

drop policy if exists "only the shop updates orders" on public.orders;
create policy "only the shop updates orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- A finished order is the shop's to remove. Nobody else can delete a row:
-- there is no delete policy for anon at all.
drop policy if exists "only the shop deletes orders" on public.orders;
create policy "only the shop deletes orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------- baskets
-- One row per visitor, replaced as she adds and removes things. The id is a
-- random string the browser keeps in localStorage: no account needed, and
-- nothing identifying unless she also leaves an order.
create table if not exists public.baskets (
  visitor text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  total numeric not null default 0,
  lang text not null default 'fr',
  lines jsonb not null default '[]'::jsonb,
  -- set once the same visitor completes checkout, so the shop can tell a
  -- basket that was left behind from one that turned into an order
  ordered boolean not null default false
);

create index if not exists baskets_updated_idx on public.baskets (updated_at desc);

alter table public.baskets enable row level security;

drop policy if exists "a visitor may start her basket" on public.baskets;
create policy "a visitor may start her basket"
  on public.baskets for insert
  to anon, authenticated
  with check (
    length(visitor) between 8 and 64
    and jsonb_typeof(lines) = 'array'
    and jsonb_array_length(lines) <= 60
    and total >= 0
  );

-- A visitor can overwrite a basket row if she knows its random id, which is
-- the point: it is her own. She still cannot read anything back.
drop policy if exists "a visitor may update her basket" on public.baskets;
create policy "a visitor may update her basket"
  on public.baskets for update
  to anon, authenticated
  using (true)
  with check (
    jsonb_typeof(lines) = 'array'
    and jsonb_array_length(lines) <= 60
    and total >= 0
  );

drop policy if exists "only the shop reads baskets" on public.baskets;
create policy "only the shop reads baskets"
  on public.baskets for select
  to authenticated
  using (public.is_admin());

drop policy if exists "only the shop deletes baskets" on public.baskets;
create policy "only the shop deletes baskets"
  on public.baskets for delete
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------- privileges
-- Row-level security filters rows; it does not hand out table privileges,
-- and this project has none by default. Without these the browser cannot
-- even insert. Note what is NOT here: anon may never select anything.
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant insert, update on public.baskets to anon, authenticated;
-- A filtered UPDATE needs SELECT on the column it filters by. The grant is
-- only the privilege: anon has no select policy, so it still reads nothing.
grant select on public.baskets to anon;
grant select, delete on public.baskets to authenticated;

-- ------------------------------------------------------------- the shop
-- Replace this with the address you sign in with. Anyone listed here can
-- read every order; nobody else can read a single one.
-- The addresses themselves are not written here: this repository is public.
-- Add yours once, by hand, in the SQL editor:
--
--   insert into public.admins (email) values ('you@example.com')
--     on conflict (email) do nothing;
