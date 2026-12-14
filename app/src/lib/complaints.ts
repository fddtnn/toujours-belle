/* Les reclamations, vues du navigateur.
 *
 * Rien ici ne lit une table : tout passe par les fonctions de
 * supabase/complaints.sql, qui exigent le jeton de la cliente. Le jeton est
 * tire par la base, remis une fois a l'ouverture, et garde ici dans
 * localStorage pour que « mes reclamations » marche toute seule au retour.
 * Il est aussi dans le lien qu'elle peut copier : c'est ce qui lui permet de
 * retrouver son fil sur un autre appareil.
 */

import { supabase } from './supabase';

const KEEP_KEY = 'tb-reclamations';

/* ------------------------------------------------------------- les types */

export interface ThreadMessage {
  author: 'customer' | 'shop';
  body: string;
  images: string[];
  created_at: string;
}

export interface Thread {
  ref: string;
  status: 'open' | 'in_progress' | 'resolved';
  name: string;
  subject: string;
  order_ref: string;
  created_at: string;
  updated_at: string;
  messages: ThreadMessage[];
}

export interface NewComplaint {
  name: string;
  contact: string;
  subject: string;
  body: string;
  orderRef: string;
  lang: string;
  images: string[];
}

/** Ce que la page garde d'une reclamation pour la retrouver au retour. */
export interface KeptTicket {
  token: string;
  ref: string;
  at: string;
}

/* --------------------------------------------- les jetons gardes ici */

export function keptTickets(): KeptTicket[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEEP_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (t): t is KeptTicket =>
        !!t && typeof t.token === 'string' && t.token.length === 32 && typeof t.ref === 'string',
    );
  } catch {
    return [];
  }
}

export function keepTicket(t: KeptTicket): void {
  try {
    const all = [t, ...keptTickets().filter((k) => k.token !== t.token)].slice(0, 20);
    localStorage.setItem(KEEP_KEY, JSON.stringify(all));
  } catch {
    /* navigation privee : le lien remis a l'ecran reste le seul chemin */
  }
}

export function forgetTicket(token: string): void {
  try {
    localStorage.setItem(KEEP_KEY, JSON.stringify(keptTickets().filter((k) => k.token !== token)));
  } catch {
    /* rien a oublier */
  }
}

/* ------------------------------------------------------------ les photos */

const MAX_SIDE = 1400;
const MAX_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGES = 3;

/* Une photo de telephone pese dix fois ce qu'il faut pour voir une mauvaise
   couleur. On la redescend avant de l'envoyer : la cliente attend moins, et
   le stockage ne se remplit pas pour rien. Si quoi que ce soit echoue, on
   renvoie le fichier d'origine plutot que de perdre la photo - la borne des
   4 Mo tient de toute facon cote serveur. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 900_000) return file;

    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob((b) => res(b), 'image/jpeg', 0.82),
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

/** Dit non avant l'envoi, dans les memes termes que le bucket. */
export function imageProblem(file: File): 'type' | 'size' | null {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return 'type';
  if (file.size > 25 * 1024 * 1024) return 'size';
  return null;
}

/**
 * Depose une photo et rend son adresse publique.
 *
 * Le nom du fichier est tire au hasard et n'a aucun rapport avec le jeton de
 * la reclamation : une adresse d'image qui circule ne donne pas le fil.
 */
export async function uploadImage(file: File): Promise<string | null> {
  if (!supabase) return null;
  const body = await shrink(file);
  if (body.size > MAX_BYTES) return null;

  const ext = body.type === 'image/png' ? 'png' : body.type === 'image/webp' ? 'webp' : 'jpg';
  const name = `${crypto.randomUUID().replace(/-/g, '')}${crypto
    .randomUUID()
    .replace(/-/g, '')
    .slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('reclamations')
    .upload(name, body, { contentType: body.type || 'image/jpeg', upsert: false });
  if (error) return null;

  const { data } = supabase.storage.from('reclamations').getPublicUrl(name);
  return data?.publicUrl ?? null;
}

/* ----------------------------------------------------------- les appels */

/** Ouvre une reclamation. Rend le jeton et le code court, ou null. */
export async function openComplaint(c: NewComplaint): Promise<KeptTicket | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('complaint_open', {
    p_name: c.name,
    p_contact: c.contact,
    p_subject: c.subject,
    p_body: c.body,
    p_order_ref: c.orderRef,
    p_lang: c.lang,
    p_images: c.images,
  });
  if (error || !data?.token) return null;

  const kept: KeptTicket = { token: data.token, ref: data.ref, at: new Date().toISOString() };
  keepTicket(kept);
  return kept;
}

/**
 * Le fil d'une reclamation.
 *
 * `null` se lit de deux facons - jeton inconnu, ou base injoignable - et la
 * page les traite pareil : elle propose d'en ouvrir une nouvelle.
 */
export async function loadThread(token: string): Promise<Thread | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('complaint_thread', { p_token: token });
  if (error || !data) return null;
  return data as Thread;
}

/** Ajoute un mot au fil. */
export async function replyToThread(
  token: string,
  body: string,
  images: string[] = [],
): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc('complaint_reply', {
    p_token: token,
    p_body: body,
    p_images: images,
  });
  return !error && data === true;
}

/** Le lien a copier pour retrouver son fil ailleurs. */
export function threadLink(token: string): string {
  const { origin, pathname } = window.location;
  const base = import.meta.env.BASE_URL || '/';
  const root = `${origin}${base.startsWith('/') ? base : pathname}`.replace(/\/+$/, '');
  return `${root}/#/reclamation?t=${token}`;
}

/* ===================================================================== */
/* Ce qui suit ne sert qu'au tableau de bord. Les policies font le tri :  */
/* sans is_admin(), ces appels rendent une liste vide ou echouent, ils ne */
/* sont donc pas un chemin derobe vers les reclamations des autres.       */
/* ===================================================================== */

export interface AdminMessage extends ThreadMessage {
  id: string;
}

export interface AdminComplaint {
  id: string;
  ref: string;
  token: string;
  created_at: string;
  updated_at: string;
  name: string;
  contact: string;
  subject: string;
  order_ref: string;
  lang: string;
  user_id: string | null;
  status: 'open' | 'in_progress' | 'resolved';
  shop_unread: boolean;
  customer_unread: boolean;
  shop_note: string;
  messages: AdminMessage[];
}

/** Toutes les reclamations, fil compris, les plus remuees en premier. */
export async function listComplaints(): Promise<AdminComplaint[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('complaints')
    .select('*, complaint_messages(id, author, body, images, created_at)')
    .order('updated_at', { ascending: false })
    .limit(300);
  if (error) return null;

  return (data ?? []).map((row) => {
    const { complaint_messages: msgs, ...rest } = row as Record<string, unknown> & {
      complaint_messages?: AdminMessage[];
    };
    return {
      ...(rest as Omit<AdminComplaint, 'messages'>),
      messages: [...(msgs ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    };
  });
}

/** Repond, allume la pastille chez la cliente et fait avancer l'etat. */
export async function answerComplaint(id: string, body: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('complaint_answer', { p_id: id, p_body: body });
  return !error;
}

export async function setComplaintStatus(
  id: string,
  status: AdminComplaint['status'],
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('complaints').update({ status }).eq('id', id);
  return !error;
}

/** Marque le fil comme lu du cote boutique. */
export async function markComplaintRead(id: string): Promise<void> {
  if (!supabase) return;
  try { await supabase.from('complaints').update({ shop_unread: false }).eq('id', id); }
  catch { /* une pastille qui reste allumee n'a jamais fait de mal */ }
}

export async function setComplaintNote(id: string, note: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('complaints').update({ shop_note: note }).eq('id', id);
  return !error;
}

/** Efface la reclamation ; les messages suivent (on delete cascade). */
/* Effacer la ligne ne suffit pas : les photos vivent dans le bucket, pas
   dans la table, et rien ne les emporte avec elle. On les retire d'abord -
   si le bucket refuse, on s'arrete, pour ne pas laisser derriere nous des
   images que plus aucun fil ne nomme et que personne ne retrouvera. */
export async function deleteComplaint(id: string, images: string[] = []): Promise<boolean> {
  if (!supabase) return false;

  const noms = images
    .map((u) => u.split('/reclamations/').pop())
    .filter((n): n is string => !!n && n.length > 0);

  if (noms.length > 0) {
    const { error } = await supabase.storage.from('reclamations').remove(noms);
    if (error) return false;
  }

  const { error } = await supabase.from('complaints').delete().eq('id', id);
  return !error;
}
