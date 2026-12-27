import { useEffect } from 'react';
import { useLocation } from 'react-router';
// @ts-expect-error - JavaScript nu, lu aussi par Node au moment du pre-rendu
import { PAGES, PRIVEES, SITE } from './pages.js';

interface Page {
  path: string;
  titre: string;
  description: string;
  priorite: number;
}

/* Chaque adresse a deja son fichier HTML, ecrit au moment de la
 * construction : une visiteuse qui arrive de Google recoit le bon titre
 * avant meme que le moindre script ne tourne.
 *
 * Mais la boutique se parcourt ensuite sans recharger la page. Sans ce
 * qui suit, le titre de la page d'arrivee resterait affiche pendant tout
 * le reste de la visite - dans l'onglet, dans l'historique, et dans le
 * favori qu'elle enregistrerait. On remet donc la tete du document en
 * accord avec l'endroit ou l'on se trouve, a chaque changement de page.
 */
function baliser(selecteur: string, creer: () => HTMLElement, valeur: string) {
  let el = document.head.querySelector(selecteur) as HTMLElement | null;
  if (!el) {
    el = creer();
    document.head.appendChild(el);
  }
  if (el.tagName === 'LINK') el.setAttribute('href', valeur);
  else el.setAttribute('content', valeur);
}

export default function useSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const chemin = pathname.replace(/\/+$/, '') || '/';
    const page: Page | undefined = (PAGES as Page[]).find((p) => p.path === chemin);

    const titre = page ? page.titre : `${SITE.nom} — Cheveux naturels`;
    const description = page
      ? page.description
      : 'Perruques et extensions en cheveux 100% naturels. Livraison en Tunisie et a l\u2019international.';

    if (document.title !== titre) document.title = titre;
    baliser('meta[name="description"]', () => {
      const m = document.createElement('meta');
      m.setAttribute('name', 'description');
      return m;
    }, description);

    /* Avec la barre finale, comme le fichier pre-rendu : deux canoniques
       qui different d'un caractere designent deux pages aux yeux de
       Google, et il choisirait alors laquelle garder. */
    const url = SITE.origine + (chemin === '/' ? '/' : chemin + '/');
    baliser('link[rel="canonical"]', () => {
      const l = document.createElement('link');
      l.setAttribute('rel', 'canonical');
      return l;
    }, url);
    baliser('meta[property="og:title"]', () => {
      const m = document.createElement('meta');
      m.setAttribute('property', 'og:title');
      return m;
    }, titre);
    baliser('meta[property="og:description"]', () => {
      const m = document.createElement('meta');
      m.setAttribute('property', 'og:description');
      return m;
    }, description);
    baliser('meta[property="og:url"]', () => {
      const m = document.createElement('meta');
      m.setAttribute('property', 'og:url');
      return m;
    }, url);

    /* Le panier et l'administration ne menent nulle part pour une
       inconnue : on demande qu'ils ne soient pas indexes, et on retire la
       demande en repartant, sans quoi elle collerait aux pages suivantes. */
    const privee = (PRIVEES as string[]).includes(chemin);
    const robots = document.head.querySelector('meta[name="robots"]');
    if (privee) {
      baliser('meta[name="robots"]', () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'robots');
        return m;
      }, 'noindex, nofollow');
    } else if (robots) {
      robots.remove();
    }
  }, [pathname]);
}
