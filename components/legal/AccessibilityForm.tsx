'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

/** "Report an accessibility problem" — goes to the accessibility coordinator (admin → פניות נגישות). */
const COPY = {
  he: {
    title: 'טופס פנייה בנושא נגישות', intro: 'נתקלתם בקושי באתר? ספרו לנו מה קרה ואיפה — נחזור אליכם ונטפל.',
    name: 'שם מלא', contact: 'טלפון או אימייל לחזרה', page: 'באיזה עמוד? (לא חובה)', issue: 'תיאור הבעיה',
    tech: 'טכנולוגיה מסייעת שבה השתמשתם (לא חובה)', techPh: 'למשל: קורא מסך NVDA, הגדלת מסך, ניווט במקלדת',
    send: 'שליחת הפנייה', sending: 'שולחים…', done: 'הפנייה התקבלה. רכז/ת הנגישות יחזרו אליכם בהקדם.',
    invalid: 'נא למלא שם, פרטי קשר ותיאור הבעיה.', failed: 'השליחה לא הצליחה. אפשר לנסות שוב או לפנות אלינו ישירות בטלפון או באימייל.',
    note: 'הפרטים ישמשו רק לטיפול בפנייה, לפי מדיניות הפרטיות.',
  },
  en: {
    title: 'Report an accessibility problem', intro: 'Had trouble using the site? Tell us what happened and where — we will get back to you and fix it.',
    name: 'Full name', contact: 'Phone or email to reply to', page: 'Which page? (optional)', issue: 'What went wrong',
    tech: 'Assistive technology you used (optional)', techPh: 'e.g. NVDA screen reader, zoom, keyboard only',
    send: 'Send', sending: 'Sending…', done: 'Thank you — our accessibility coordinator will get back to you soon.',
    invalid: 'Please add your name, a way to reach you and what went wrong.', failed: 'Could not send. Please try again, or call or email us directly.',
    note: 'Used only to handle your request, as described in our privacy policy.',
  },
};

export default function AccessibilityForm({ lang = 'he' }: { lang?: 'he' | 'en' }) {
  const t = COPY[lang];
  const [f, setF] = useState({ name: '', contact: '', page: '', issue: '', tech: '' });
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(s => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!f.name.trim() || f.contact.trim().length < 5 || f.issue.trim().length < 5) { setError(t.invalid); return; }
    setState('busy');
    try {
      const res = await fetch('/api/accessibility', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      if (!res.ok) throw new Error();
      setState('done');
    } catch { setState('idle'); setError(t.failed); }
  }

  if (state === 'done') return <div className="a11y-form a11y-form-done" role="status"><Check size={18} /> {t.done}</div>;
  return (
    <form id="report" className="a11y-form" onSubmit={submit} noValidate>
      <h2>{t.title}</h2>
      <p>{t.intro}</p>
      <div className="a11y-form-grid">
        <label>{t.name}<input value={f.name} onChange={set('name')} autoComplete="name" required maxLength={80} /></label>
        <label>{t.contact}<input value={f.contact} onChange={set('contact')} autoComplete="email" required maxLength={120} dir="ltr" /></label>
      </div>
      <label>{t.page}<input value={f.page} onChange={set('page')} maxLength={200} dir="ltr" /></label>
      <label>{t.issue}<textarea value={f.issue} onChange={set('issue')} rows={5} required maxLength={2000} /></label>
      <label>{t.tech}<input value={f.tech} onChange={set('tech')} maxLength={120} placeholder={t.techPh} /></label>
      {error && <p className="a11y-form-error" role="alert">{error}</p>}
      <button className="btn-primary" disabled={state === 'busy'}>{state === 'busy' ? t.sending : t.send}</button>
      <small>{t.note}</small>
    </form>
  );
}
