'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { when } from '@/lib/admin/types';

type Status = 'new' | 'in_progress' | 'resolved';
type Row = { id: string; name: string; contact: string; page: string; issue: string; assistive_tech: string; status: Status; admin_note: string; created_at: string };
const LABEL: Record<Status, string> = { new: 'חדשה', in_progress: 'בטיפול', resolved: 'טופלה' };

/** Accessibility problem reports from the site's form. Answer and fix — the law expects a reply within a reasonable time. */
export default function AccessibilityReports() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabaseBrowser().from('accessibility_reports').select('*').order('created_at', { ascending: false }).limit(300);
    if (error) setError('הטעינה נכשלה.');
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function update(r: Row, values: Partial<Pick<Row, 'status' | 'admin_note'>>) {
    setRows(all => all.map(x => (x.id === r.id ? { ...x, ...values } : x)));
    const { error } = await supabaseBrowser().from('accessibility_reports').update(values).eq('id', r.id);
    if (error) { setError('השמירה נכשלה.'); load(); }
  }
  async function remove(r: Row) {
    if (!window.confirm(`למחוק את הפנייה של ${r.name}?`)) return;
    const { error } = await supabaseBrowser().from('accessibility_reports').delete().eq('id', r.id);
    if (error) { setError('המחיקה נכשלה.'); return; }
    setRows(all => all.filter(x => x.id !== r.id));
  }

  return (
    <section>
      <header className="adm-head">
        <div><h1>פניות נגישות</h1><p>פניות מהטופס בהצהרת הנגישות. חזרו לפונה, תקנו, וסמנו "טופלה".</p></div>
        <button className="adm-btn" onClick={load} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> רענון</button>
      </header>
      {error && <p className="adm-error" role="alert">{error}</p>}
      {rows.length === 0 ? <div className="adm-empty">{loading ? 'טוענים…' : 'אין פניות.'}</div> : (
        <div className="adm-a11y-list">
          {rows.map(r => (
            <article key={r.id} className={`adm-a11y s-${r.status}`}>
              <header>
                <b>{r.name}</b>
                <a href={r.contact.includes('@') ? `mailto:${r.contact}` : `tel:${r.contact}`} dir="ltr">{r.contact}</a>
                <small>{when(r.created_at)}</small>
                <select value={r.status} onChange={e => update(r, { status: e.target.value as Status })}>
                  {(Object.keys(LABEL) as Status[]).map(s => <option key={s} value={s}>{LABEL[s]}</option>)}
                </select>
                <button className="adm-icon" onClick={() => remove(r)} aria-label="מחיקה"><Trash2 size={14} /></button>
              </header>
              <p>{r.issue}</p>
              {(r.page || r.assistive_tech) && <small dir="auto">{[r.page, r.assistive_tech].filter(Boolean).join(' · ')}</small>}
              <input defaultValue={r.admin_note} placeholder="הערה פנימית / מה תוקן" onBlur={e => e.target.value !== r.admin_note && update(r, { admin_note: e.target.value })} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
