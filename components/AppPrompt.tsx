'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useI18n } from '@/lib/i18n/client';
import { isIOS, isStandalone, registerServiceWorker } from '@/lib/push';
import NotifyButton from './NotifyButton';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
const SEEN_KEY = 'dr-app-prompt';
const SNOOZE_DAYS = 10;

/*
 * Suggests putting the store on the home screen.
 * Android / desktop Chrome: the browser's own install prompt. iPhone: a short "Share → Add to Home Screen" guide.
 * Inside the installed app: offers notifications instead. Shown once in a while, after the shopper has looked around.
 */
export default function AppPrompt() {
  const { t } = useI18n();
  const [mode, setMode] = useState<'android' | 'ios' | 'notify' | null>(null);
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    registerServiceWorker();
    const snoozed = () => {
      try { const v = Number(localStorage.getItem(SEEN_KEY) || 0); return Date.now() - v < SNOOZE_DAYS * 864e5; } catch { return false; }
    };
    const onBip = (e: Event) => { e.preventDefault(); setInstallEvt(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', onBip);
    // the "turn on notifications" button on an iPhone outside the app opens the guide
    const onAsk = () => setMode(isIOS() ? 'ios' : 'android');
    window.addEventListener('dr-show-install', onAsk);

    const timer = window.setTimeout(() => {
      if (snoozed()) return;
      if (isStandalone()) {
        if ('Notification' in window && Notification.permission === 'default') setMode('notify');
      } else if (isIOS()) setMode('ios');
    }, 25000);
    return () => { window.clearTimeout(timer); window.removeEventListener('beforeinstallprompt', onBip); window.removeEventListener('dr-show-install', onAsk); };
  }, []);

  // Android: show our card once the browser says the store can be installed
  useEffect(() => {
    if (!installEvt) return;
    let snoozed = false;
    try { snoozed = Date.now() - Number(localStorage.getItem(SEEN_KEY) || 0) < SNOOZE_DAYS * 864e5; } catch { /* ignore */ }
    if (snoozed) return;
    const timer = window.setTimeout(() => setMode(m => m ?? 'android'), 20000);
    return () => window.clearTimeout(timer);
  }, [installEvt]);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  function dismiss() {
    try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch { /* ignore */ }
    setMode(null);
  }
  async function install() {
    if (!installEvt) return;
    await installEvt.prompt();
    await installEvt.userChoice.catch(() => null);
    setInstallEvt(null);
    dismiss();
  }

  return (
    <AnimatePresence>
      {mode && (
        <motion.div className="app-pop-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          onMouseDown={e => { if (e.target === e.currentTarget) dismiss(); }}>
          <motion.aside className="app-pop" role="dialog" aria-modal="true" aria-label={mode === 'notify' ? t.app.notify : t.app.installTitle}
            initial={{ opacity: 0, scale: 0.9, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}>
            <motion.img className="app-pop-icon" src="/icons/icon-192.png" alt=""
              initial={{ rotate: -8, scale: 0.7 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.08 }} />
            <h3>{mode === 'notify' ? t.app.notify : t.app.installTitle}</h3>
            <p>{t.app.installText}</p>
            {mode === 'ios' && (
              <p className="app-steps"><ShareIcon /> {t.app.iosSteps}<br />{t.app.iosPushNote}</p>
            )}
            {mode === 'android' && !installEvt && <p className="app-steps">{t.app.androidSteps}</p>}
            <div className="app-actions">
              {mode === 'android' && installEvt && <button className="btn-primary" onClick={install}>{t.app.install}</button>}
              {mode === 'notify' && <NotifyButton />}
              <button className="btn-outline" onClick={dismiss}>{t.app.notNow}</button>
            </div>
            <button className="app-prompt-close" aria-label={t.app.close} onClick={dismiss}><X size={16} /></button>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ShareIcon() {
  return (
    <svg className="ios-share" width="15" height="17" viewBox="0 0 15 17" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.5 1v10M4 4.5L7.5 1 11 4.5M4.5 7H2.5A1.5 1.5 0 001 8.5v6A1.5 1.5 0 002.5 16h10a1.5 1.5 0 001.5-1.5v-6A1.5 1.5 0 0012.5 7h-2" />
    </svg>
  );
}
