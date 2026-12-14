-- Toujours Belle - le bucket des photos de reclamation
--
-- A passer apres complaints.sql. Reentrant lui aussi.
--
-- C'est la partie la plus exposee du site : il faut bien qu'une visiteuse
-- non identifiee puisse deposer une photo, sinon elle ne peut pas montrer
-- la mauvaise couleur recue. Quatre bornes tiennent cette porte :
--
--   * 4 Mo par fichier, et rien que des images (regle du bucket, pas du
--     navigateur : un script qui contourne la page se fait refuser pareil) ;
--   * on depose, on ne liste pas, on ne remplace pas, on n'efface pas -
--     une photo deja la ne peut donc pas etre ecrasee par une autre ;
--   * le nom du fichier est tire au hasard par la page et ne contient JAMAIS
--     le jeton de la reclamation : une URL d'image qui fuite ne donne pas le
--     fil qui va avec ;
--   * le bucket est public en LECTURE PAR URL seulement. Sans policy de
--     select, personne ne peut demander la liste de ce qu'il contient, donc
--     une photo ne se trouve qu'avec son adresse exacte, longue et tiree au
--     hasard.
--
-- Ce qui reste : quelqu'un peut deposer des images pour rien et faire
-- grossir le stockage. C'est le prix d'un depot anonyme sur un site sans
-- serveur. Le bucket se surveille depuis Supabase > Storage, et la requete
-- du bas dit en une ligne ce qu'il pese.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reclamations', 'reclamations', true, 4194304,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "a visitor may drop a photo"        on storage.objects;
drop policy if exists "only the shop lists the photos"    on storage.objects;
drop policy if exists "only the shop removes a photo"     on storage.objects;

-- Deposer : oui. Le reste des verbes n'est accorde a personne d'anonyme.
create policy "a visitor may drop a photo"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'reclamations');

-- Lister et relire par l'API : la boutique seule. (La lecture par URL
-- publique ne passe pas par ici - c'est ce qui permet a la cliente de
-- revoir sa propre photo dans son fil.)
create policy "only the shop lists the photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'reclamations' and public.is_admin());

create policy "only the shop removes a photo"
  on storage.objects for delete to authenticated
  using (bucket_id = 'reclamations' and public.is_admin());

-- Ce que pese le bucket, quand on veut jeter un oeil :
--
--   select count(*) as photos,
--          pg_size_pretty(sum((metadata->>'size')::bigint)) as poids
--     from storage.objects where bucket_id = 'reclamations';
