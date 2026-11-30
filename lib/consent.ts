'use client';

/*
 * The shopper's cookie / storage choice. Essential storage (bag, sign-in, this choice) is always on;
 * anything optional (today: first-party analytics) runs only after an explicit "yes".
 * Saved in this browser, with the date and the version of the wording it was given for.
 */
export const CONSENT_VERSION = 1;
const KEY = 'dr-consent';
export type Consent = { v: number; analytics: boolean; at: string };

export function readConsent(): Consent | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null') as Consent | null;
    return c && c.v === CONSENT_VERSION ? c : null;
  } catch { return null; }
}

export function saveConsent(analytics: boolean) {
  const c: Consent = { v: CONSENT_VERSION, analytics, at: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ }
  if (!analytics) {
    // withdrawing consent also drops the analytics ids kept in this browser
    try { localStorage.removeItem('dr-vid'); localStorage.removeItem('dr-visit'); } catch { /* ignore */ }
  }
  window.dispatchEvent(new CustomEvent('dr-consent', { detail: c }));
  return c;
}

export const analyticsAllowed = () => readConsent()?.analytics === true;

/** Re-open the cookie settings (footer link). */
export const openCookieSettings = () => window.dispatchEvent(new Event('dr-open-cookies'));
