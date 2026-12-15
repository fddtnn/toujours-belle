-- Deux facons de plus de joindre la cliente : WhatsApp et e-mail.
--
-- Le telephone seul ne suffit pas hors de Tunisie : un appel international
-- coute, se perd, et ne laisse pas de trace. WhatsApp porte le message et
-- les photos, l'e-mail porte ce qui doit rester ecrit. La page de commande
-- exige desormais les deux.
--
-- Les commandes deja passees n'ont evidemment ni l'un ni l'autre : les
-- colonnes arrivent donc avec une chaine vide, et rien d'ancien ne casse.
--
-- A lancer une fois dans l'editeur SQL de Supabase.

alter table public.orders add column if not exists whatsapp text not null default '';
alter table public.orders add column if not exists email    text not null default '';

-- La policy d'insertion borne tout ce que le navigateur ecrit. Sans la
-- reprendre, ces deux colonnes seraient les seules a accepter n'importe
-- quelle longueur : on les borne comme les autres.
drop policy if exists "anyone may place an order" on public.orders;
create policy "anyone may place an order"
  on public.orders for insert
  to anon, authenticated
  with check (
    length(name) between 1 and 120
    and length(phone) between 4 and 40
    and length(whatsapp) between 4 and 40
    and length(email) between 5 and 160
    and position('@' in email) > 1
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

-- Verification : les deux colonnes sont la, et la policy les borne.
--
--   select column_name, data_type, column_default
--     from information_schema.columns
--    where table_name = 'orders' and column_name in ('whatsapp', 'email');
--
--   select with_check from pg_policies
--    where tablename = 'orders' and policyname = 'anyone may place an order';
