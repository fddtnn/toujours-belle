import { supabase } from './supabase';
import { visitorId } from './shopDb';

/* Who comes to the shop, counted without following anyone around.
 *
 * One row per session: the random id the basket already uses, a two-letter
 * country, a system, where she arrived from, and the first page. No IP
 * address is stored, and none is sent anywhere - the country is read from
 * the browser's own time zone rather than looked up at some third party, so
 * the visit never leaves this site. See supabase/visits.sql.
 *
 * Like everything else in shopDb, it must never break a page: every failure
 * is swallowed. */

const SESSION_KEY = 'tb-session';
const SESSION_AT = 'tb-session-at';
const SESSION_MS = 30 * 60 * 1000; // a visit ends after 30 min of quiet

/* ------------------------------------------------------------------ system */

export function detectOs(): string {
  const ua = navigator.userAgent || '';
  const touch = navigator.maxTouchPoints || 0;
  /* An iPad has said "Macintosh" since iPadOS 13; the touch points are what
     still tell them apart. */
  if (/iPhone|iPod/.test(ua)) return 'iOS';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'iPadOS';
  if (/Android/.test(ua)) return 'Android';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Macintosh|Mac OS X/.test(ua)) return 'macOS';
  if (/CrOS/.test(ua)) return 'ChromeOS';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Autre';
}

/* ----------------------------------------------------------------- country */

/* Time zone to country. It is an approximation and it is deliberate: the
   alternative is handing every visitor's IP address to a geolocation API on
   every visit. A zone that is not listed falls back to the language tag's
   region (fr-TN -> TN), then to blank. */
const ZONE_COUNTRY: Record<string, string> = {
  'Africa/Tunis': 'TN', 'Africa/Algiers': 'DZ', 'Africa/Casablanca': 'MA',
  'Africa/Tripoli': 'LY', 'Africa/Cairo': 'EG', 'Africa/Khartoum': 'SD',
  'Africa/Lagos': 'NG', 'Africa/Abidjan': 'CI', 'Africa/Dakar': 'SN',
  'Africa/Nouakchott': 'MR', 'Africa/Bamako': 'ML', 'Africa/Johannesburg': 'ZA',
  'Africa/Nairobi': 'KE', 'Africa/Accra': 'GH', 'Africa/Douala': 'CM',
  'Europe/Paris': 'FR', 'Europe/Brussels': 'BE', 'Europe/Luxembourg': 'LU',
  'Europe/Zurich': 'CH', 'Europe/Berlin': 'DE', 'Europe/Vienna': 'AT',
  'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES',
  'Europe/Lisbon': 'PT', 'Europe/London': 'GB', 'Europe/Dublin': 'IE',
  'Europe/Amsterdam': 'NL', 'Europe/Copenhagen': 'DK', 'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO', 'Europe/Helsinki': 'FI', 'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ', 'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR',
  'Europe/Moscow': 'RU', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA',
  'Europe/Malta': 'MT', 'Europe/Zagreb': 'HR', 'Europe/Belgrade': 'RS',
  'Asia/Riyadh': 'SA', 'Asia/Dubai': 'AE', 'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM',
  'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Damascus': 'SY',
  'Asia/Baghdad': 'IQ', 'Asia/Jerusalem': 'IL', 'Asia/Tehran': 'IR',
  'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN',
  'Asia/Dhaka': 'BD', 'Asia/Jakarta': 'ID', 'Asia/Kuala_Lumpur': 'MY',
  'Asia/Singapore': 'SG', 'Asia/Bangkok': 'TH', 'Asia/Manila': 'PH',
  'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
  'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Detroit': 'US',
  'America/Toronto': 'CA', 'America/Montreal': 'CA', 'America/Vancouver': 'CA',
  'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR',
  'America/Buenos_Aires': 'AR', 'America/Argentina/Buenos_Aires': 'AR',
  'America/Bogota': 'CO', 'America/Santiago': 'CL', 'America/Lima': 'PE',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Perth': 'AU',
  'Pacific/Auckland': 'NZ',
};

export function detectCountry(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const hit = ZONE_COUNTRY[zone];
    if (hit) return hit;
    const region = new Intl.Locale(navigator.language || '').region;
    return region ? region.toUpperCase().slice(0, 2) : '';
  } catch {
    return '';
  }
}

/* ---------------------------------------------------------------- provenance */

const HOST_SOURCE: [RegExp, string][] = [
  [/(^|\.)google\./, 'Google'],
  [/(^|\.)(tiktok|bytedance)\./, 'TikTok'],
  [/(^|\.)(facebook|fb)\./, 'Facebook'],
  [/(^|\.)instagram\./, 'Instagram'],
  [/(^|\.)(whatsapp|wa\.me)/, 'WhatsApp'],
  [/(^|\.)(messenger)\./, 'Messenger'],
  [/(^|\.)(snapchat)\./, 'Snapchat'],
  [/(^|\.)(youtube|youtu\.be)/, 'YouTube'],
  [/(^|\.)pinterest\./, 'Pinterest'],
  [/(^|\.)(twitter|x)\.com$/, 'X'],
  [/(^|\.)linkedin\./, 'LinkedIn'],
  [/(^|\.)bing\./, 'Bing'],
  [/(^|\.)(yahoo|search\.yahoo)\./, 'Yahoo'],
  [/(^|\.)duckduckgo\./, 'DuckDuckGo'],
  [/(^|\.)yandex\./, 'Yandex'],
  [/(^|\.)(mail\.google|outlook|mail\.yahoo)\./, 'E-mail'],
];

export function detectSource(): string {
  try {
    /* A campaign tag wins: it is what the shop itself put on the link. */
    const utm = new URLSearchParams(window.location.search).get('utm_source');
    if (utm) {
      const clean = utm.trim().slice(0, 40);
      const known = HOST_SOURCE.find(([re]) => re.test(clean.toLowerCase()));
      return known ? known[1] : clean;
    }

    const ref = document.referrer;
    if (!ref) return 'Direct';

    const host = new URL(ref).hostname.toLowerCase();
    if (host === window.location.hostname) return 'Direct';

    const hit = HOST_SOURCE.find(([re]) => re.test(host));
    if (hit) return hit[1];

    /* An unknown referrer is kept as its own host, so a link from a blog or
       a forum shows up by name instead of disappearing into "other". */
    return host.replace(/^www\./, '').slice(0, 40);
  } catch {
    return 'Direct';
  }
}

/* -------------------------------------------------------------------- session */

function sessionId(): string | null {
  try {
    const now = Date.now();
    const last = Number(localStorage.getItem(SESSION_AT) || 0);
    let id = localStorage.getItem(SESSION_KEY) || '';
    const fresh = !id || now - last > SESSION_MS;
    if (fresh) {
      id = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + now.toString(36))
        .replace(/-/g, '').slice(0, 32);
      localStorage.setItem(SESSION_KEY, id);
    }
    localStorage.setItem(SESSION_AT, String(now));
    return fresh ? id : null; // null = this visit is already counted
  } catch {
    return null;
  }
}

/** Counts this visit once per session. Safe to call on every page change. */
export async function recordVisit(): Promise<void> {
  if (!supabase) return;
  /* Not the shop's own machine, and not a headless browser: neither is a
     customer, and both would otherwise sit in the figures for good. */
  if (navigator.webdriver) return;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return;

  /* The shop's own dashboard is not a visit. */
  if ((window.location.hash || '').startsWith('#/admin')) return;

  const session = sessionId();
  if (!session) return;

  const visitor = visitorId();
  if (!visitor) return;

  try {
    await supabase.from('visits').insert({
      visitor,
      session,
      country: detectCountry(),
      os: detectOs(),
      source: detectSource(),
      path: (window.location.hash || '#/').slice(0, 200),
      lang: (document.documentElement.lang || '').slice(0, 8),
    });
  } catch {
    /* a visit that is not counted is not worth an error on the page */
  }
}
