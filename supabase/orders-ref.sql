-- Le numero de commande que la cliente voit.
--
-- Il est tire dans son navigateur, pas ici : l'e-mail part avant que la
-- ligne soit enregistree, et un numero donne par la base arriverait donc
-- trop tard pour y figurer. Tire au depart, le meme numero se retrouve sur
-- la page de confirmation, dans l'e-mail, dans le message WhatsApp et sur
-- cette ligne - c'est tout l'interet.
--
-- Vide par defaut : les commandes deja passees n'en portent aucun, et leur
-- en inventer un apres coup ne voudrait rien dire pour la cliente qui ne
-- l'a jamais vu.
alter table public.orders add column if not exists ref text not null default '';

-- La politique d'insertion enumere ce qu'une inconnue a le droit d'ecrire.
-- Un champ qu'elle ne nomme pas ne peut pas etre rempli : il faut donc la
-- reecrire pour que `ref` passe, en le bornant comme le reste.
drop policy if exists "anyone may place an order" on public.orders;
create policy "anyone may place an order"
  on public.orders for insert
  to anon, authenticated
  with check (
    length(ref) <= 20
    and length(name) between 1 and 120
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
    and status = 'new'
    and shop_note = ''
  );
