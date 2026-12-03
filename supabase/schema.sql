-- Toujours Belle - loyalty programme
--
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste
-- -> Run. It is safe to run again; every statement checks first.
--
-- The design rule behind all of it: the browser may READ a customer's own
-- points and may ASK for one of a few fixed free rewards. It may never write
-- a points value. Everything that depends on a real order is entered by the
-- shop, from the dashboard.

-- ---------------------------------------------------------------------------
-- 1. The ledger: one row per movement of points.
-- ---------------------------------------------------------------------------

create table if not exists public.loyalty_ledger (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  points      integer not null,                 -- negative = points spent
  spend_tnd   numeric(10, 2) not null default 0,-- the order that earned them
  reason      text not null default '',
  action_key  text,                             -- set only for free rewards
  created_at  timestamptz not null default now()
);

create index if not exists loyalty_ledger_user_idx
  on public.loyalty_ledger (user_id, created_at desc);

-- A free reward can only be taken once per customer.
create unique index if not exists loyalty_ledger_one_claim
  on public.loyalty_ledger (user_id, action_key)
  where action_key is not null;

-- ---------------------------------------------------------------------------
-- 2. Row-level security.
--
-- One policy, and it only grants SELECT. There is deliberately no insert,
-- update or delete policy: with RLS on, anything not granted is refused, so
-- the anon and authenticated keys cannot write to this table at all. Writes
-- come from the dashboard (service role, which bypasses RLS) or from the
-- function in section 3.
-- ---------------------------------------------------------------------------

alter table public.loyalty_ledger enable row level security;

-- PostgREST reaches the table as the `authenticated` role, so the grant has to
-- be explicit: RLS decides which rows, the grant decides whether the role may
-- look at all. Spelled out here rather than relying on the project's "grant
-- API access to new tables automatically" setting, which is off by default and
-- should stay off - every other table stays closed unless it says otherwise.
grant select on public.loyalty_ledger to authenticated;

drop policy if exists "read own ledger" on public.loyalty_ledger;
create policy "read own ledger"
  on public.loyalty_ledger
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 3. The free rewards.
--
-- The browser names an action; this function decides what it is worth. That
-- keeps the amount out of reach of the page, where anyone could change it.
-- The values must match CLAIMABLE in app/src/lib/loyalty.ts.
-- ---------------------------------------------------------------------------

create or replace function public.claim_action(p_action text)
returns public.loyalty_ledger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_points integer;
  v_row    public.loyalty_ledger;
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  v_points := case p_action
    when 'blog'      then 100
    when 'instagram' then 100
    when 'facebook'  then 100
    when 'tiktok'    then 100
    else null
  end;

  if v_points is null then
    raise exception 'unknown action %', p_action using errcode = '22023';
  end if;

  insert into public.loyalty_ledger (user_id, points, reason, action_key)
  values (auth.uid(), v_points, p_action, p_action)
  on conflict do nothing
  returning * into v_row;

  if v_row.id is null then
    raise exception 'already claimed' using errcode = '23505';
  end if;

  return v_row;
end;
$$;

revoke all on function public.claim_action(text) from public, anon;
grant execute on function public.claim_action(text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Crediting an order (what the shop does after a WhatsApp sale)
--
-- Table Editor -> loyalty_ledger -> Insert row:
--
--   user_id    the customer's id, from Authentication -> Users
--   spend_tnd  what she actually paid, e.g. 450
--   points     what that is worth at her tier:
--                Membre        1    point  per TND   ->  450
--                Insider       1.25 points per TND   ->  563
--                Icône         1.5  points per TND   ->  675
--                Cercle Privé  2    points per TND   ->  900
--   reason     e.g. 'Commande #118 - perruque Carré'
--   action_key leave empty
--
-- Her tier follows from the sum of spend_tnd, so it rises on its own.
--
-- Points she spends are a row with a negative points value and spend_tnd 0,
-- e.g. points -1000, reason 'Remise 10 TND - commande #124'. 100 points = 1 TND.
--
-- Other rewards the page advertises, entered the same way with spend_tnd 0:
--   first order 200 | birthday 500/625/750/1000 by tier | product review 300
--   referral 4500 points (45 TND) once her friend has paid
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 5. A quick look at where everyone stands (read-only helper for the shop).
--    Dashboard -> SQL Editor. Not exposed to the site.
-- ---------------------------------------------------------------------------

create or replace view public.loyalty_summary as
  select
    l.user_id,
    u.email,
    sum(l.points)::integer                      as points,
    (sum(l.points) / 100)::integer              as points_value_tnd,
    sum(l.spend_tnd)                            as spend_tnd,
    case
      when sum(l.spend_tnd) >= 2000 then 'Cercle Privé'
      when sum(l.spend_tnd) >= 1000 then 'Icône'
      when sum(l.spend_tnd) >=  400 then 'Insider'
      else 'Membre'
    end                                         as tier,
    max(l.created_at)                           as last_activity
  from public.loyalty_ledger l
  join auth.users u on u.id = l.user_id
  group by l.user_id, u.email;

revoke all on public.loyalty_summary from public, anon, authenticated;
