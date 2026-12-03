'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { enablePush, pushState, type PushState } from '@/lib/push';
import { useI18n } from '@/lib/i18n/client';

/**
 * The bell in the header. Blinks while notifications are off; one tap turns them on.
 * Once they are on it shows a small tick and stops blinking.
 */
export default function NotifyBell() {
  const { t } = useI18n();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [tip, setTip] = useState('');

  useEffect(() => { setState(pushState()); }, []);
  useEffect(() => { if (!tip) return; const id = setTimeout(() => setTip(''), 3200); return () => clearTimeout(id); }, [tip]);
  if (!state || state === 'unsupported') return null;

  const on = state === 'granted';
  async function click() {
    if (on) return setTip(t.app.notifyOn);
    if (state === 'denied') return setTip(t.app.notifyBlocked);
    if (state === 'needs-install') { window.dispatchEvent(new Event('dr-show-install')); return; }
    setBusy(true);
    try {
      const s = await enablePush();
      setState(s);
      setTip(s === 'granted' ? t.app.notifyOn : s === 'denied' ? t.app.notifyBlocked : '');
    } catch { setTip(t.app.notifyFail); }
    setBusy(false);
  }

  const Icon = on ? BellRing : state === 'denied' ? BellOff : Bell;
  return (
    <span className="bell-wrap">
      <button className={`bell-btn ${on ? 'is-on' : state === 'denied' ? 'is-off' : 'is-pending'}`} onClick={click} disabled={busy}
        aria-label={on ? t.app.notifyOn : t.app.notify} title={on ? t.app.notifyOn : t.app.notify}>
        <Icon size={18} strokeWidth={1.5} />
        {on ? <span className="bell-tick" aria-hidden="true">✓</span> : state !== 'denied' && <span className="bell-dot" aria-hidden="true" />}
      </button>
      {tip && <span className="bell-tip" role="status">{tip}</span>}
    </span>
  );
}
