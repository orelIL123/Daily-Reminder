'use client';
import { openCookieSettings } from '@/lib/consent';

/** "Change my cookie choice" button on the cookie policy page. */
export default function CookieSettingsLink() {
  return <p><button type="button" className="btn-outline" onClick={openCookieSettings}>שינוי הגדרות העוגיות</button></p>;
}
