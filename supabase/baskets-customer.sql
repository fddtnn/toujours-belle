-- Toujours Belle - qui remplit le panier
--
-- A executer dans Supabase : SQL Editor -> New query -> coller -> Run.
-- Le script peut etre relance sans risque. Rien n'est supprime : les deux
-- colonnes s'ajoutent si elles manquent, et les policies existantes sont
-- modifiees sur place avec alter policy.
--
-- Un panier abandonne ne disait que « fabd3a1c7fa6... ». Deux colonnes de
-- plus : le prenom, et l'identifiant du compte quand la personne est
-- connectee. Les paniers deja enregistres restent valides et s'affichent
-- en « Invitee », ce qu'ils sont.

-- ----------------------------------------------------------- 1. colonnes

alter table public.baskets
  add column if not exists customer text not null default '';

-- Le nom est tape par le navigateur et peut donc etre n'importe quoi. Celui-ci
-- ne l'est pas : la policy ci-dessous exige qu'il corresponde a la personne
-- connectee, ou reste vide. C'est lui qui distingue une cliente d'une
-- visiteuse qui a simplement tape un prenom.
alter table public.baskets
  add column if not exists user_id uuid references auth.users (id) on delete set null;

-- ----------------------------------------------------------- 2. policies
-- Les conditions d'origine (supabase/orders.sql) sont reprises telles
-- quelles ; deux s'y ajoutent, a la fin de chaque bloc.
--
-- Sans cette partie la fonctionnalite marche quand meme, mais le badge
-- « compte » ne prouve plus rien : n'importe qui pourrait ecrire un user_id
-- qui n'est pas le sien, et un nom de n'importe quelle longueur.
--
-- Verifie en base apres coup, en role anon et dans une transaction annulee :
-- un user_id qui n'est pas le sien -> 42501, violation de la policy ; un
-- panier d'invitee ordinaire -> accepte ; et anon n'en relit toujours aucune
-- ligne.

alter policy "a visitor may start her basket" on public.baskets
  with check (
    length(visitor) between 8 and 64
    and jsonb_typeof(lines) = 'array'
    and jsonb_array_length(lines) <= 60
    and total >= 0
    and length(customer) <= 80
    and (user_id is null or user_id = auth.uid())
  );

alter policy "a visitor may update her basket" on public.baskets
  using (true)
  with check (
    jsonb_typeof(lines) = 'array'
    and jsonb_array_length(lines) <= 60
    and total >= 0
    and length(customer) <= 80
    and (user_id is null or user_id = auth.uid())
  );
