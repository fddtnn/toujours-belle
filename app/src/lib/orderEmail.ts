/* Sending an order to the shop from a site with no server of its own.
 *
 * GitHub Pages serves files and nothing else, so the browser has to hand the
 * order to someone who can send mail. Web3Forms does that with a single
 * public access key and no account: the key is bound to one inbox at their
 * end, so the worst a copied key allows is mail to that same inbox. That is
 * why it is safe in a public repository, and why it is passed in at build
 * time like the other keys rather than written here.
 *
 * With no key configured the call reports `configured: false` instead of
 * pretending to have sent anything - the checkout then shows the buyer a way
 * to send the same details on WhatsApp, so an order is never quietly lost.
 */

export interface OrderLine {
  name: string;
  options: string[];
  qty: number;
  unitPrice: number;
  /** Cart key: the product id and the chosen options, joined by "|". */
  id?: string;
  /** Photo of the exact product, so the shop can recognise it at a glance. */
  image?: string;
}

export interface OrderDetails {
  /* Le numero que la cliente voit a l'ecran. Il est tire dans son
     navigateur avant l'envoi, pour que la page de confirmation, l'e-mail,
     le message WhatsApp et la ligne enregistree portent tous le meme :
     un seul mot au telephone suffit alors a retrouver la commande. */
  ref: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  note: string;
  lines: OrderLine[];
  total: number;
  /* what the buyer was looking at, so the shop can read the order back in
     the same language it was placed in */
  lang: string;
}

const KEY = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();
const ENDPOINT = 'https://api.web3forms.com/submit';

export const emailConfigured = () => KEY.length > 0;

export function orderText(o: OrderDetails): string {
  /* La cle du panier est la reference du modele suivie des options
     choisies. Seule la reference compte ici : deux perruques portent
     souvent des noms voisins, et c'est ce code-la qui designe la piece
     exacte dans le stock. Sans lui, un e-mail ne suffisait pas a savoir
     quoi preparer. */
  const lines = o.lines.map((l, i) => {
    const ref = (l.id || '').split('|')[0];
    const prix = l.qty > 1
      ? `x${l.qty} × ${l.unitPrice} = ${l.unitPrice * l.qty} TND`
      : `x1 — ${l.unitPrice} TND`;
    return [
      `${i + 1}. ${l.name}${ref ? `  [${ref}]` : ''}`,
      `   ${l.options.filter(Boolean).join(' / ')}`,
      `   ${prix}`,
    ].join('\n');
  });
  return [
    `Commande : ${o.ref}`,
    `Nom      : ${o.name}`,
    `Téléphone: ${o.phone}`,
    `WhatsApp : ${o.whatsapp}`,
    `E-mail   : ${o.email}`,
    `Ville    : ${o.city}`,
    `Adresse  : ${o.address}`,
    o.note ? `Note     : ${o.note}` : 'Note     : —',
    '',
    'Commande :',
    ...lines,
    '',
    `Total : ${o.total} TND`,
    `Langue du site : ${o.lang}`,
  ].join('\n');
}

export type SendResult =
  | { ok: true }
  | { ok: false; configured: false }
  | { ok: false; configured: true; error: string };

export async function sendOrderEmail(o: OrderDetails): Promise<SendResult> {
  if (!KEY) return { ok: false, configured: false };
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: KEY,
        subject: `Commande ${o.ref} — ${o.name} — ${o.total} TND`,
        from_name: 'Toujours Belle',
        /* Repondre a l'e-mail tombe chez la cliente, pas dans le vide. Un
           message qui porte une adresse de reponse reelle passe aussi mieux
           les filtres que celui qui n'en a aucune. */
        ...(o.email ? { replyto: o.email } : {}),
        message: orderText(o),
      }),
    });
    const body = await res.json().catch(() => ({}) as { message?: string });
    if (res.ok && (body as { success?: boolean }).success !== false) return { ok: true };
    return {
      ok: false,
      configured: true,
      error: (body as { message?: string }).message || `HTTP ${res.status}`,
    };
  } catch (e) {
    return { ok: false, configured: true, error: e instanceof Error ? e.message : String(e) };
  }
}

/* ----------------------------------------------------------------------- */

export interface ComplaintMail {
  ref: string;
  name: string;
  contact: string;
  subject: string;
  orderRef: string;
  body: string;
  lang: string;
  photos: number;
}

/**
 * Previent la boutique qu'une reclamation vient d'arriver.
 *
 * Le jeton de suivi n'est PAS dans ce courrier : il n'ouvre qu'un seul fil,
 * et le tableau de bord montre deja tout sans lui. Un e-mail qui se perd ne
 * doit pas donner acces a la conversation d'une cliente.
 */
export async function sendComplaintEmail(c: ComplaintMail): Promise<SendResult> {
  if (!KEY) return { ok: false, configured: false };
  const text = [
    `Reference : ${c.ref}`,
    `Nom       : ${c.name}`,
    `Contact   : ${c.contact || '—'}`,
    `Sujet     : ${c.subject || '—'}`,
    `Commande  : ${c.orderRef || '—'}`,
    `Langue    : ${c.lang}`,
    `Photos    : ${c.photos}`,
    '',
    c.body,
    '',
    'A lire et a repondre depuis le tableau de bord, onglet Complaints.',
  ].join('\n');

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: KEY,
        subject: `Reclamation ${c.ref} — ${c.name}`,
        from_name: 'Toujours Belle',
        /* Le contact est un champ libre : elle a pu y mettre un telephone.
           On ne s'en sert comme adresse de reponse que si c'en est une. */
        ...(/^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/.test(c.contact || '') ? { replyto: c.contact } : {}),
        message: text,
      }),
    });
    const body = await res.json().catch(() => ({}) as { message?: string });
    if (res.ok && (body as { success?: boolean }).success !== false) return { ok: true };
    return { ok: false, configured: true, error: (body as { message?: string }).message || `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, configured: true, error: e instanceof Error ? e.message : String(e) };
  }
}
