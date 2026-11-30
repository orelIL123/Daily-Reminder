'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { readConsent, saveConsent } from '@/lib/consent';

/*
 * Cookie & storage consent (Privacy Protection Law, Amendment 13; the Privacy Protection Authority's
 * position on consent, Feb 2026): clear wording, a real choice with "Accept" and "Reject" side by side,
 * nothing optional switched on before the shopper says yes, and a way back to change it any time.
 */
const COPY = {
  en: {
    title: 'Cookies & privacy',
    text: 'We use essential storage to keep your bag and run the shop. With your permission we also measure, anonymously, which pages and pieces are viewed so we can improve the store. No advertising cookies, nothing shared with ad networks.',
    accept: 'Accept all', reject: 'Essential only', settings: 'Settings', save: 'Save my choice',
    essential: 'Essential', essentialText: 'Your bag, checkout, and remembering this choice. Always on — the shop cannot work without them.',
    analytics: 'Anonymous analytics', analyticsText: 'Pages and pieces viewed, steps in checkout, device type and country. A random id in this browser; no name, email or IP address is kept. Deleted after about 13 months.',
    always: 'Always on', more: 'Cookie policy', privacy: 'Privacy policy',
  },
  he: {
    title: 'עוגיות ופרטיות',
    text: 'אנחנו משתמשים באחסון חיוני כדי לשמור את סל הקניות ולהפעיל את החנות. באישורכם נמדוד גם, באופן אנונימי, אילו עמודים ופריטים נצפו כדי לשפר את האתר. אין עוגיות פרסום ואין העברה לרשתות פרסום.',
    accept: 'אישור הכול', reject: 'חיוניות בלבד', settings: 'הגדרות', save: 'שמירת הבחירה',
    essential: 'חיוניות', essentialText: 'סל הקניות, הקופה וזכירת הבחירה הזו. תמיד פעילות — בלעדיהן החנות לא יכולה לעבוד.',
    analytics: 'מדידה אנונימית', analyticsText: 'עמודים ופריטים שנצפו, שלבי הקנייה, סוג מכשיר ומדינה. מזהה אקראי בדפדפן; לא נשמרים שם, אימייל או כתובת IP. נמחק אחרי כ־13 חודשים.',
    always: 'תמיד פעיל', more: 'מדיניות עוגיות', privacy: 'מדיניות פרטיות',
  },
};

export default function CookieConsent({ lang = 'en' }: { lang?: 'en' | 'he' }) {
  const t = COPY[lang];
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const c = readConsent();
    if (!c) { const id = window.setTimeout(() => setOpen(true), 900); return () => window.clearTimeout(id); }
    setAnalytics(c.analytics);
  }, []);
  useEffect(() => {
    const reopen = () => { setAnalytics(readConsent()?.analytics ?? false); setDetails(true); setOpen(true); };
    window.addEventListener('dr-open-cookies', reopen);
    return () => window.removeEventListener('dr-open-cookies', reopen);
  }, []);

  const choose = (a: boolean) => { saveConsent(a); setAnalytics(a); setOpen(false); setDetails(false); };

  return (
    <AnimatePresence>
      {open && (
        <motion.section className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title" dir={lang === 'he' ? 'rtl' : 'ltr'} lang={lang}
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
          <h2 id="consent-title">{t.title}</h2>
          <p>{t.text}</p>

          <AnimatePresence initial={false}>
            {details && (
              <motion.div className="consent-details" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <div className="consent-row">
                  <div><strong>{t.essential}</strong><small>{t.essentialText}</small></div>
                  <span className="consent-always">{t.always}</span>
                </div>
                <label className="consent-row">
                  <div><strong>{t.analytics}</strong><small>{t.analyticsText}</small></div>
                  <input type="checkbox" role="switch" className="consent-switch" checked={analytics} onChange={e => setAnalytics(e.target.checked)} aria-label={t.analytics} />
                </label>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="consent-actions">
            {details
              ? <button className="btn-primary" onClick={() => choose(analytics)}>{t.save}</button>
              : <button className="btn-primary" onClick={() => choose(true)}>{t.accept}</button>}
            <button className="btn-outline" onClick={() => choose(false)}>{t.reject}</button>
            {!details && <button className="consent-link" onClick={() => setDetails(true)}>{t.settings}</button>}
          </div>
          <p className="consent-links"><a href="/legal/cookies">{t.more}</a> · <a href="/legal/privacy">{t.privacy}</a></p>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
