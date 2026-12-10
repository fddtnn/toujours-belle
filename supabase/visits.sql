-- Toujours Belle - audience de la boutique
--
-- À exécuter une fois dans Supabase : SQL Editor -> New query -> coller ->
-- Run. Le script peut être relancé sans risque.
--
-- Ce que la table garde, et rien d'autre : un identifiant aléatoire tiré du
-- navigateur, un pays sur deux lettres, un système, une provenance et une
-- page. Pas d'adresse IP, pas de nom, pas d'e-mail. Le pays est résolu dans
-- le navigateur de la visiteuse, une fois par mois ; c'est le code à deux
-- lettres qui arrive ici, jamais l'adresse.
--
-- Même règle que pour les commandes : le navigateur écrit, il ne lit rien.
-- Les chiffres ne ressortent que par les deux fonctions du bas, qui exigent
-- une adresse inscrite dans public.admins.

create table if not exists public.visits (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  -- le même identifiant aléatoire que les paniers : il distingue deux
  -- personnes sans dire qui elles sont
  visitor     text not null,
  -- une visite = une session ; une nouvelle après 30 minutes d'inactivité
  session     text not null,
  country     text not null default '',   -- 'TN', 'FR', 'DE'...
  os          text not null default '',   -- iOS, Android, Windows, macOS...
  source      text not null default '',   -- Direct, Google, TikTok...
  path        text not null default '',
  lang        text not null default ''
);

create index if not exists visits_created_idx on public.visits (created_at desc);
create index if not exists visits_visitor_idx on public.visits (visitor);

-- une seule ligne par session, même si la page est rechargée
create unique index if not exists visits_session_uniq on public.visits (session);

alter table public.visits enable row level security;

-- Le navigateur peut déposer une visite, avec des champs bornés pour que la
-- table ne puisse pas servir de dépotoir.
drop policy if exists "a visitor may log a visit" on public.visits;
create policy "a visitor may log a visit"
  on public.visits for insert
  to anon, authenticated
  with check (
    length(visitor) between 8 and 64
    and length(session) between 8 and 64
    and length(country) <= 2
    and length(os) <= 20
    and length(source) <= 40
    and length(path) <= 200
    and length(lang) <= 8
  );

-- Personne ne lit la table ligne par ligne, pas même la boutique : il n'y a
-- aucune policy de SELECT. Les chiffres passent uniquement par les fonctions
-- ci-dessous, qui ne rendent que des totaux.
--
-- Supabase accorde par défaut TOUS les droits sur une nouvelle table de
-- public à anon et authenticated. TRUNCATE n'est pas filtré par la sécurité
-- au niveau des lignes : il est donc repris ici, avec tout le reste dont le
-- navigateur n'a pas besoin. Seul INSERT est rendu.
revoke all on public.visits from anon, authenticated;
grant insert on public.visits to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Les compteurs par période.
--
-- « visites » = sessions, « visiteurs » = personnes distinctes. Une personne
-- qui revient trois fois dans la journée compte pour trois visites et un
-- visiteur.
-- ---------------------------------------------------------------------------

create or replace function public.visit_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when public.is_admin() then (
    select jsonb_object_agg(k, v) from (
      select 'today' as k, jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor)) as v
        from public.visits where created_at >= date_trunc('day', now())
      union all
      select 'yesterday', jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor))
        from public.visits
        where created_at >= date_trunc('day', now()) - interval '1 day'
          and created_at <  date_trunc('day', now())
      union all
      select 'd7', jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor))
        from public.visits where created_at >= now() - interval '7 days'
      union all
      select 'd30', jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor))
        from public.visits where created_at >= now() - interval '30 days'
      union all
      select 'd90', jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor))
        from public.visits where created_at >= now() - interval '90 days'
      union all
      select 'all', jsonb_build_object(
        'visits', count(*), 'visitors', count(distinct visitor))
        from public.visits
    ) t
  ) else '{}'::jsonb end;
$$;

-- ---------------------------------------------------------------------------
-- Les répartitions, pour la période choisie dans la page.
-- p_days : 0 = aujourd'hui, -1 = hier, 7/30/90 = la fenêtre, null = tout.
-- ---------------------------------------------------------------------------

create or replace function public.visit_breakdown(p_days integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_from timestamptz;
  -- La borne haute ne sert qu'a « hier » : ailleurs elle excluait les visites
  -- de l'instant meme, donc elle part a l'infini.
  v_to   timestamptz := 'infinity'::timestamptz;
begin
  if not public.is_admin() then
    return '{}'::jsonb;
  end if;

  if p_days is null then
    v_from := '-infinity'::timestamptz;
  elsif p_days = 0 then
    v_from := date_trunc('day', now());
  elsif p_days = -1 then
    v_from := date_trunc('day', now()) - interval '1 day';
    v_to   := date_trunc('day', now());
  else
    v_from := now() - make_interval(days => p_days);
  end if;

  return jsonb_build_object(
    'countries', coalesce((
      select jsonb_agg(x) from (
        select country as key, count(*) as visits,
               count(distinct visitor) as visitors
          from public.visits
         where created_at >= v_from and created_at < v_to
         group by country order by count(*) desc limit 40
      ) x), '[]'::jsonb),
    'os', coalesce((
      select jsonb_agg(x) from (
        select os as key, count(*) as visits,
               count(distinct visitor) as visitors
          from public.visits
         where created_at >= v_from and created_at < v_to
         group by os order by count(*) desc limit 20
      ) x), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(x) from (
        select source as key, count(*) as visits,
               count(distinct visitor) as visitors
          from public.visits
         where created_at >= v_from and created_at < v_to
         group by source order by count(*) desc limit 30
      ) x), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(x) from (
        select path as key, count(*) as visits,
               count(distinct visitor) as visitors
          from public.visits
         where created_at >= v_from and created_at < v_to
         group by path order by count(*) desc limit 15
      ) x), '[]'::jsonb),
    'daily', coalesce((
      select jsonb_agg(x order by x.key) from (
        select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as key,
               count(*) as visits, count(distinct visitor) as visitors
          from public.visits
         where created_at >= greatest(v_from, now() - interval '90 days')
           and created_at < v_to
         group by 1
      ) x), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.visit_overview() from public, anon;
revoke all on function public.visit_breakdown(integer) from public, anon;
grant execute on function public.visit_overview() to authenticated;
grant execute on function public.visit_breakdown(integer) to authenticated;
