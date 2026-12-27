import type { ReactElement } from 'react';

/* One place for the shop's social accounts - aujourd'hui aucun.
 *
 * Quand des comptes existeront, leurs adresses s'ecrivent ici et nulle part
 * ailleurs. C'est par recopie que le lien Facebook avait autrefois derive :
 * le pied de page pointait vers une autre page que celle dont la boutique se
 * servait.
 *
 * Les adresses s'ecrivent sans le suivi que les applications accrochent au
 * lien partage (`utm_source=qr`, `igsh=`, `_t=`) : il appartient a celui qui
 * a copie le lien, pas a la boutique.
 */

export interface Social {
  name: string;
  url: string;
  label: string;
}

/* Vide, et c'est voulu (27/12/2026). Les quatre comptes qui figuraient ici
   n'existent pas : Instagram et TikTok repondent « compte introuvable », et
   Threads reprend le nom Instagram, donc pas davantage. Une cliente qui
   cliquait l'icone dans le pied de page tombait sur une erreur, et les
   donnees structurees annoncaient aux moteurs des profils absents.

   La liste reste, plutot que d'arracher le composant : le jour ou la
   boutique ouvre ses comptes, une ligne par compte suffit a tout rallumer -
   le pied de page, le bandeau d'arrivee, et les recompenses de fidelite
   mises en commentaire dans pages/Rewards.tsx. SocialIcon garde d'ailleurs
   les dessins des cinq reseaux, prets a servir. */
export const SOCIAL: Social[] = [];

/* The shop's WhatsApp, in both the forms the site needs: digits for a wa.me
   link, and spaced for reading. It used to be a placeholder repeated in four
   files. */
export const WHATSAPP = '21654983989';
export const WHATSAPP_DISPLAY = '+216 54 983 989';

export function SocialIcon({ name, size = 18 }: { name: string; size?: number }) {
  const iconColor = 'var(--tb-text)';
  const s = String(size);
  const icons: Record<string, ReactElement> = {
    instagram: (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: iconColor }}><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/></svg>
    ),
    tiktok: (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" style={{ color: iconColor }}><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.75a8.23 8.23 0 004.83 1.55V6.93a4.85 4.85 0 01-1.07-.24z"/></svg>
    ),
    facebook: (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: iconColor }}><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
    ),
    youtube: (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: iconColor }}><path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19.13C5.12 19.56 12 19.56 12 19.56s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.33 29 29 0 00-.46-5.35z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>
    ),
    threads: (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" style={{ color: iconColor }}><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.88-6.433 2.525-8.483C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.005.545c-1.065-3.69-3.637-5.62-7.33-5.73-2.99-.103-5.042.738-6.59 2.227-1.317 1.617-2.098 3.686-2.122 6.29v.013c.024 2.608.805 4.68 2.123 6.002 1.55 1.564 3.62 2.405 6.32 2.508 2.413.09 4.34-.663 5.72-2.236 1.218-1.39 1.86-3.366 1.85-5.671-.007-1.608-.367-2.855-1.07-3.706-.637-.77-1.555-1.16-2.73-1.16-.862 0-1.603.32-2.155.925-.626.688-.943 1.635-.943 2.815 0 .15.005.3.014.447.087 1.398.075 2.912-.034 4.24-1.013.194-2.058.29-3.105.287h-.007c-3.135-.01-5.097-1.713-5.164-4.587-.03-1.35.37-2.455 1.19-3.29.913-.93 2.25-1.42 3.855-1.42.413 0 .83.033 1.24.098l.174.698c-.45-.072-.91-.108-1.37-.108-1.355 0-2.457.4-3.207 1.163-.667.677-.98 1.582-.954 2.69.055 2.35 1.637 3.72 4.45 3.728.86.003 1.71-.07 2.52-.215.085-1.187.095-2.54.03-3.83-.007-.146-.01-.293-.01-.44 0-1.39.39-2.54 1.13-3.356.78-.86 1.86-1.31 3.13-1.31 1.52 0 2.71.52 3.53 1.51.88 1.06 1.33 2.59 1.34 4.42.01 2.64-.72 4.93-2.12 6.52-1.62 1.85-3.9 2.73-6.77 2.62z"/></svg>
    ),
  };
  return icons[name] || null;
}

/* A row of the accounts. `only` narrows it - the arrival notice shows the
   three the shop posts on, not Threads. */
export function SocialRow({
  only,
  size = 18,
  gap = 12,
  boxed = false,
}: {
  only?: string[];
  size?: number;
  gap?: number;
  boxed?: boolean;
}) {
  const list = only ? SOCIAL.filter((s) => only.includes(s.name)) : SOCIAL;
  return (
    <div className="flex items-center justify-center" style={{ gap: `${gap}px` }}>
      {list.map((s) => (
        <a
          key={s.name}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          className="flex items-center justify-center transition-opacity duration-200 hover:opacity-70"
          style={boxed ? {
            /* 44px keeps it tappable on a phone */
            width: '44px', height: '44px', borderRadius: '12px',
            backgroundColor: 'var(--tb-surface)',
            border: '1px solid var(--glass-border)',
          } : undefined}
        >
          <SocialIcon name={s.name} size={size} />
        </a>
      ))}
    </div>
  );
}
