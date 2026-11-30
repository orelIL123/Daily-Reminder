'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';

/*
 * The accessibility button (bottom corner of every page) and its menu: bigger text, high contrast,
 * underlined links, a plain readable font and "stop animations". Choices are kept in this browser.
 * The menu links to the accessibility statement and to the form for reporting a problem.
 * These options help — the site itself is built to Israeli Standard 5568 / WCAG 2.0 AA.
 */
type Prefs = { text: 0 | 1 | 2; contrast: boolean; links: boolean; readable: boolean; still: boolean };
const DEFAULT: Prefs = { text: 0, contrast: false, links: false, readable: false, still: false };
const KEY = 'dr-a11y';

const COPY = {
  en: {
    open: 'Accessibility', title: 'Accessibility', close: 'Close accessibility menu',
    text: 'Text size', normal: 'Normal', large: 'Large', larger: 'Larger',
    contrast: 'High contrast', links: 'Underline links', readable: 'Readable font', still: 'Stop animations',
    reset: 'Reset', statement: 'Accessibility statement', report: 'Report an accessibility problem',
  },
  he: {
    open: 'נגישות', title: 'תפריט נגישות', close: 'סגירת תפריט הנגישות',
    text: 'גודל טקסט', normal: 'רגיל', large: 'גדול', larger: 'גדול מאוד',
    contrast: 'ניגודיות גבוהה', links: 'הדגשת קישורים', readable: 'גופן קריא', still: 'עצירת אנימציות',
    reset: 'איפוס', statement: 'הצהרת נגישות', report: 'דיווח על בעיית נגישות',
  },
};

function apply(p: Prefs) {
  const c = document.documentElement.classList;
  c.toggle('a11y-text-1', p.text === 1);
  c.toggle('a11y-text-2', p.text === 2);
  c.toggle('a11y-contrast', p.contrast);
  c.toggle('a11y-links', p.links);
  c.toggle('a11y-readable', p.readable);
  c.toggle('a11y-still', p.still);
}

export default function AccessibilityRoot({ lang = 'en', children }: { lang?: 'en' | 'he'; children?: React.ReactNode }) {
  const t = COPY[lang];
  const [p, setP] = useState<Prefs>(DEFAULT);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { const s = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') } as Prefs; setP(s); apply(s); } catch { /* defaults */ }
  }, []);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('button, a')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const set = (patch: Partial<Prefs>) => {
    const n = { ...p, ...patch };
    setP(n); apply(n);
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* ignore */ }
  };
  const toggles: [keyof Prefs, string][] = [['contrast', t.contrast], ['links', t.links], ['readable', t.readable], ['still', t.still]];

  return (
    <MotionConfig reducedMotion={p.still ? 'always' : 'user'}>
      {children}
      <button ref={btn} type="button" className="a11y-fab" aria-label={t.open} aria-expanded={open} aria-controls="a11y-panel" onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.2" r="1.7" fill="currentColor" stroke="none" />
          <path d="M5 8.2c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.2v5.3M12 14.5l-3 6M12 14.5l3 6" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id="a11y-panel" ref={panel} className="a11y-panel" role="dialog" aria-label={t.title} dir={lang === 'he' ? 'rtl' : 'ltr'} lang={lang}
            initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.2 }}>
            <header>
              <h2>{t.title}</h2>
              <button type="button" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label={t.close}><X size={16} /></button>
            </header>
            <div className="a11y-group" role="group" aria-label={t.text}>
              <span>{t.text}</span>
              <div className="a11y-seg">
                {([0, 1, 2] as const).map(n => (
                  <button key={n} type="button" aria-pressed={p.text === n} className={p.text === n ? 'is-on' : ''} onClick={() => set({ text: n })}>
                    {[t.normal, t.large, t.larger][n]}
                  </button>
                ))}
              </div>
            </div>
            <div className="a11y-toggles">
              {toggles.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={!!p[k]} className={p[k] ? 'is-on' : ''} onClick={() => set({ [k]: !p[k] } as Partial<Prefs>)}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="a11y-reset" onClick={() => set(DEFAULT)}>{t.reset}</button>
            <nav className="a11y-links">
              <a href="/legal/accessibility">{t.statement}</a>
              <a href="/legal/accessibility#report">{t.report}</a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
