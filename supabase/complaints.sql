-- Toujours Belle - reclamations (support tickets)
--
-- A passer une fois dans l'editeur SQL de Supabase. Le script est reentrant.
--
-- La boutique est un site statique : le navigateur ecrit ici avec la cle
-- anon, que tout le monde peut lire dans le bundle. Trois regles doivent
-- donc tenir en meme temps :
--   * une cliente peut ouvrir une reclamation et repondre a la sienne,
--   * elle peut relire la sienne, et seulement la sienne,
--   * personne ne lit celles des autres, la boutique exceptee.
--
-- Rien de tout cela ne passe par une policy de lecture : les deux tables
-- n'en ont aucune. Tout ce que la cliente peut faire passe par trois
-- fonctions `security definer` qui exigent son jeton. Le jeton fait
-- 128 bits tires au hasard COTE BASE - le navigateur ne le choisit pas -,
-- donc il ne se devine pas, et c'est lui seul qui ouvre un fil.
--
-- Le code court (TB-XXXXXX) n'ouvre rien : il sert a se parler au telephone.

-- =========================================================== 1. les tables

create table if not exists public.complaints (
  id          uuid primary key default gen_random_uuid(),
  -- le secret : c'est lui qui donne acces au fil, jamais affiche en clair
  -- ailleurs que dans le lien remis a la cliente
  token       text not null unique,
  -- le code court, lisible au telephone, qui n'ouvre rien
  ref         text not null unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null,
  -- e-mail ou telephone : c'est la cliente qui choisit
  contact     text not null default '',
  subject     text not null default '',
  -- numero ou reference de commande, quand elle l'a sous la main
  order_ref   text not null default '',
  lang        text not null default 'fr',
  -- renseigne seulement pour un vrai compte : la fonction le lit de la
  -- session, jamais du navigateur
  user_id     uuid references auth.users (id) on delete set null,
  status      text not null default 'open'
              check (status in ('open', 'in_progress', 'resolved')),
  -- une reponse de la boutique que la cliente n'a pas encore lue, et
  -- l'inverse : de quoi poser une pastille de chaque cote
  shop_unread     boolean not null default true,
  customer_unread boolean not null default false,
  -- la note que la boutique se laisse a elle-meme ; jamais rendue a la
  -- cliente par aucune des fonctions ci-dessous
  shop_note   text not null default ''
);

create index if not exists complaints_updated_idx on public.complaints (updated_at desc);
create index if not exists complaints_user_idx    on public.complaints (user_id);

create table if not exists public.complaint_messages (
  id           uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints (id) on delete cascade,
  created_at   timestamptz not null default now(),
  -- qui parle : 'customer' ou 'shop'. La cliente ne peut ecrire que
  -- 'customer' (la fonction l'impose), la boutique que 'shop' (la policy).
  author       text not null check (author in ('customer', 'shop')),
  body         text not null default '',
  -- les chemins des photos dans le bucket 'reclamations', trois au plus
  images       text[] not null default '{}'
);

create index if not exists complaint_msg_idx
  on public.complaint_messages (complaint_id, created_at);

-- ====================================================== 2. ce qui est ferme

alter table public.complaints          enable row level security;
alter table public.complaint_messages  enable row level security;

-- Supabase accorde TOUS les droits a anon sur une table neuve du schema
-- public, TRUNCATE compris - et TRUNCATE ne passe pas par RLS. Tout est
-- repris, et rien n'est rendu : la cliente n'ecrit que par les fonctions.
revoke all on public.complaints         from anon, authenticated;
revoke all on public.complaint_messages from anon, authenticated;

-- La boutique, elle, lit et travaille directement.
grant select, update, delete on public.complaints         to authenticated;
grant select, insert, delete on public.complaint_messages to authenticated;

drop policy if exists "only the shop reads complaints"     on public.complaints;
drop policy if exists "only the shop updates complaints"   on public.complaints;
drop policy if exists "only the shop deletes complaints"   on public.complaints;
drop policy if exists "only the shop reads messages"       on public.complaint_messages;
drop policy if exists "only the shop writes its answer"    on public.complaint_messages;
drop policy if exists "only the shop deletes messages"     on public.complaint_messages;

create policy "only the shop reads complaints"
  on public.complaints for select to authenticated using (public.is_admin());

create policy "only the shop updates complaints"
  on public.complaints for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "only the shop deletes complaints"
  on public.complaints for delete to authenticated using (public.is_admin());

create policy "only the shop reads messages"
  on public.complaint_messages for select to authenticated using (public.is_admin());

-- La boutique ne peut ecrire qu'en son propre nom : une reponse signee
-- 'customer' serait un mot mis dans la bouche de la cliente.
create policy "only the shop writes its answer"
  on public.complaint_messages for insert to authenticated
  with check (public.is_admin() and author = 'shop');

create policy "only the shop deletes messages"
  on public.complaint_messages for delete to authenticated using (public.is_admin());

-- ========================================== 3. ouvrir une reclamation

create or replace function public.complaint_open(
  p_name      text,
  p_contact   text,
  p_subject   text,
  p_body      text,
  p_order_ref text default '',
  p_lang      text default 'fr',
  p_images    text[] default '{}'
) returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_token text;
  v_ref   text;
  v_id    uuid;
  v_tries int := 0;
begin
  -- Les memes bornes que le formulaire, mais du cote ou elles tiennent.
  if length(coalesce(p_name, '')) not between 2 and 80 then
    raise exception 'nom invalide' using errcode = '22023';
  end if;
  if length(coalesce(p_contact, '')) > 120 then
    raise exception 'contact invalide' using errcode = '22023';
  end if;
  if length(coalesce(p_body, '')) not between 10 and 2000 then
    raise exception 'message invalide' using errcode = '22023';
  end if;
  if length(coalesce(p_subject, '')) > 60
     or length(coalesce(p_order_ref, '')) > 60
     or length(coalesce(p_lang, '')) > 8 then
    raise exception 'champ trop long' using errcode = '22023';
  end if;
  if coalesce(array_length(p_images, 1), 0) > 3 then
    raise exception 'trois photos au maximum' using errcode = '22023';
  end if;

  -- Le jeton est tire ici, pas dans le navigateur : 32 caracteres hex, les
  -- 122 bits de hasard d'un UUID v4. gen_random_uuid() est une fonction du
  -- coeur de Postgres - gen_random_bytes, elle, vient de pgcrypto, qui sur
  -- Supabase vit dans le schema `extensions` et resterait donc introuvable
  -- avec le search_path verrouille ci-dessus.
  v_token := replace(gen_random_uuid()::text, '-', '');

  -- Le code court peut se cogner ; on retente plutot que d'echouer.
  loop
    v_ref := 'TB-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
    exit when not exists (select 1 from public.complaints where ref = v_ref);
    v_tries := v_tries + 1;
    if v_tries > 20 then
      raise exception 'impossible de tirer une reference' using errcode = '55000';
    end if;
  end loop;

  insert into public.complaints (token, ref, name, contact, subject, order_ref, lang, user_id)
  values (v_token, v_ref, btrim(p_name), btrim(p_contact), btrim(p_subject),
          btrim(p_order_ref), p_lang, auth.uid())
  returning id into v_id;

  insert into public.complaint_messages (complaint_id, author, body, images)
  values (v_id, 'customer', btrim(p_body), coalesce(p_images, '{}'));

  return jsonb_build_object('token', v_token, 'ref', v_ref);
end;
$$;

-- ============================================ 4. relire son propre fil

create or replace function public.complaint_thread(p_token text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v public.complaints%rowtype;
  v_msgs jsonb;
begin
  if length(coalesce(p_token, '')) <> 32 then
    return null;
  end if;

  select * into v from public.complaints where token = p_token;
  if not found then
    return null;
  end if;

  -- Elle vient de lire : la pastille de son cote s'eteint.
  if v.customer_unread then
    update public.complaints set customer_unread = false where id = v.id;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'author', m.author, 'body', m.body,
           'images', m.images, 'created_at', m.created_at
         ) order by m.created_at), '[]'::jsonb)
    into v_msgs
    from public.complaint_messages m
   where m.complaint_id = v.id;

  -- shop_note n'est pas dans cette liste, et c'est voulu.
  return jsonb_build_object(
    'ref', v.ref, 'status', v.status, 'name', v.name,
    'subject', v.subject, 'order_ref', v.order_ref,
    'created_at', v.created_at, 'updated_at', v.updated_at,
    'messages', v_msgs
  );
end;
$$;

-- ======================================== 5. repondre a sa propre reclamation

create or replace function public.complaint_reply(
  p_token  text,
  p_body   text,
  p_images text[] default '{}'
) returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_n  int;
begin
  if length(coalesce(p_token, '')) <> 32 then
    return false;
  end if;
  if length(coalesce(p_body, '')) not between 1 and 2000 then
    raise exception 'message invalide' using errcode = '22023';
  end if;
  if coalesce(array_length(p_images, 1), 0) > 3 then
    raise exception 'trois photos au maximum' using errcode = '22023';
  end if;

  select id into v_id from public.complaints where token = p_token;
  if not found then
    return false;
  end if;

  -- Un fil ne grandit pas sans fin : de quoi tenir un echange, pas un forum.
  select count(*) into v_n from public.complaint_messages where complaint_id = v_id;
  if v_n >= 40 then
    raise exception 'ce fil est complet' using errcode = '22023';
  end if;

  insert into public.complaint_messages (complaint_id, author, body, images)
  values (v_id, 'customer', btrim(p_body), coalesce(p_images, '{}'));

  -- Elle a rajoute quelque chose : la boutique a de nouveau a lire, et une
  -- reclamation resolue se rouvre d'elle-meme.
  update public.complaints
     set shop_unread = true,
         updated_at  = now(),
         status      = case when status = 'resolved' then 'open' else status end
   where id = v_id;

  return true;
end;
$$;

-- =========================================================== 6. les droits

revoke all on function public.complaint_open(text, text, text, text, text, text, text[]) from public;
revoke all on function public.complaint_thread(text)                                     from public;
revoke all on function public.complaint_reply(text, text, text[])                        from public;

grant execute on function public.complaint_open(text, text, text, text, text, text, text[]) to anon, authenticated;
grant execute on function public.complaint_thread(text)                                     to anon, authenticated;
grant execute on function public.complaint_reply(text, text, text[])                        to anon, authenticated;

-- ================================================ 7. le fil vu du magasin
--
-- La boutique lit les tables directement (policies ci-dessus), mais une
-- reponse touche deux tables : autant que ce soit un seul geste.

create or replace function public.complaint_answer(
  p_id   uuid,
  p_body text
) returns boolean
language plpgsql
volatile
security invoker          -- les policies s'appliquent : is_admin() decide
set search_path = public
as $$
begin
  if length(coalesce(p_body, '')) not between 1 and 2000 then
    raise exception 'reponse invalide' using errcode = '22023';
  end if;

  insert into public.complaint_messages (complaint_id, author, body)
  values (p_id, 'shop', btrim(p_body));

  update public.complaints
     set customer_unread = true,
         shop_unread     = false,
         updated_at      = now(),
         status          = case when status = 'open' then 'in_progress' else status end
   where id = p_id;

  return true;
end;
$$;

revoke all on function public.complaint_answer(uuid, text) from public, anon;
grant execute on function public.complaint_answer(uuid, text) to authenticated;
