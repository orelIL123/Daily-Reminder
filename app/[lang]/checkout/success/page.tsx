'use client';

import { Suspense, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { storeConfig } from '@/store.config';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n/client';

function Success() {
  const params = useSearchParams();
  const { clear } = useCart();
  const { t, href } = useI18n();
  const demo = params.get('demo') === '1';
  const manual = params.get('manual') === '1';
  const [saved, setSaved] = useState<{ order: number; total: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try { const v = sessionStorage.getItem('dr-order'); if (v) setSaved(JSON.parse(v)); } catch { /* ignore */ }
    clear();
  }, [clear]);

  if (manual) {
    const n = params.get('order') ?? '';
    const { bitPhone, whatsappNumber } = storeConfig.contact;
    const text = saved?.text ?? t.success.waOrder(n, '');
    const copy = async () => { try { await navigator.clipboard.writeText(bitPhone.replace(/\D/g, '')); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } };
    return (
      <div className="success">
        <span className="eyebrow-sm">{t.success.order(n)}</span>
        <h1>{t.success.manualTitle}</h1>
        <p>{t.success.manualIntro}</p>
        <div className="success-manual">
          <section className="pay-step">
            <b>{t.success.stepPay}</b>
            {saved && <span className="pay-amount">{saved.total}</span>}
            <p>{saved ? t.success.payExact(saved.total) : t.success.payExact('the total')}</p>
            <div className="pay-bit"><code>{bitPhone}</code><button type="button" className="pay-copy" onClick={copy}>{copied ? t.success.copied : t.success.copy}</button></div>
          </section>
          <section className="pay-step">
            <b>{t.success.stepSend}</b>
            <p>{t.success.sendText}</p>
            <a className="pay-wa" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {t.success.sendBtn}</a>
          </section>
          <p className="pay-hold">{t.success.hold}</p>
        </div>
        <Link className="btn-primary" href={href('/')}>{t.success.back}</Link>
      </div>
    );
  }
  return (
    <div className="success">
      <span className="eyebrow-sm">{t.success.order(params.get('order') ?? '')}</span>
      <h1>{t.success.title}</h1>
      <p>{demo ? t.success.demo : t.success.paid}</p>
      <Link className="btn-primary" href={href('/')}>{t.success.back}</Link>
    </div>
  );
}

export default function SuccessPage() {
  return <Suspense><Success /></Suspense>;
}
