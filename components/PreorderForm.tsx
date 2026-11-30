'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useI18n } from '@/lib/i18n/client';

/** "Reserve a pre-order" for a coming-soon piece: name, phone, size and colour. Lands in the admin → הזמנות מוקדמות. */
export default function PreorderForm({ product, size, setSize, color, setColor, colors, onCancel }: {
  product: Product; size: string; setSize: (s: string) => void; color: string; setColor: (c: string) => void; colors: string[]; onCancel: () => void;
}) {
  const { t, name: nameOf, color: colorName } = useI18n();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim() || phone.replace(/\D/g, '').length < 9) { setError(t.preorder.invalid); return; }
    if (product.sizes.length > 0 && !size) { setError(t.preorder.pickSize); return; }
    setState('busy');
    try {
      const res = await fetch('/api/preorder', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, name: name.trim(), phone: phone.trim(), size, color }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('done');
    } catch { setState('error'); setError(t.preorder.failed); }
  }

  return (
    <motion.div className="preorder" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
      {state === 'done' ? (
        <motion.div className="preorder-done" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <span className="preorder-tick"><Check size={18} /></span>
          <strong>{t.preorder.doneTitle}</strong>
          <p>{t.preorder.doneText(nameOf(product))}</p>
        </motion.div>
      ) : (
        <form onSubmit={submit} noValidate>
          <header>
            <strong>{t.preorder.title}</strong>
            <button type="button" className="preorder-x" onClick={onCancel} aria-label={t.product.close}><X size={15} /></button>
          </header>
          <label>{t.preorder.name}<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" required maxLength={80} /></label>
          <label>{t.preorder.phone}<input value={phone} onChange={e => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required maxLength={20} /></label>
          <div className="preorder-row">
            {product.sizes.length > 0 && (
              <label>{t.product.size}
                <select value={size} onChange={e => setSize(e.target.value)} required>
                  <option value="">{t.preorder.choose}</option>
                  {product.sizes.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            )}
            {colors.length > 0 && (
              <label>{t.product.color}
                <select value={color} onChange={e => setColor(e.target.value)}>
                  {colors.map(c => <option key={c} value={c}>{colorName(c)}</option>)}
                </select>
              </label>
            )}
          </div>
          {error && <p className="preorder-error" role="alert">{error}</p>}
          <button className="focus-cta is-ready is-preorder" disabled={state === 'busy'}>{state === 'busy' ? t.preorder.sending : t.preorder.submit}</button>
          <small className="preorder-privacy">{t.preorder.privacyNote} <a href="/legal/privacy" target="_blank">{t.preorder.privacyLink}</a></small>
        </form>
      )}
    </motion.div>
  );
}
