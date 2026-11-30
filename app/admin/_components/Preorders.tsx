'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageCircle, Phone, RefreshCw, Trash2 } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { PREORDER_STATUS_LABEL, when, type PreorderRow, type PreorderStatus } from '@/lib/admin/types';

const STATUSES = Object.keys(PREORDER_STATUS_LABEL) as PreorderStatus[];
const intl = (phone: string) => { const d = phone.replace(/\D/g, ''); return d.startsWith('0') ? `972${d.slice(1)}` : d; };

/** Pre-order requests for "coming soon" pieces: who, what size and colour, and where each one stands. */
export default function Preorders() {
  const [rows, setRows] = useState<PreorderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'open' | 'all' | PreorderStatus>('open');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabaseBrowser().from('preorders').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) setError('הטעינה נכשלה.');
    setRows((data ?? []) as PreorderRow[]);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => rows.filter(r => filter === 'all' || (filter === 'open' ? r.status === 'new' || r.status === 'contacted' : r.status === filter)), [rows, filter]);
  // how many are waiting per piece / size — handy for ordering stock
  const summary = useMemo(() => {
    const m = new Map<string, { name: string; total: number; sizes: Record<string, number> }>();
    for (const r of rows) {
      if (r.status === 'cancelled') continue;
      const k = r.product_id ?? r.product_name;
      const e = m.get(k) ?? { name: r.product_name, total: 0, sizes: {} };
      e.total++;
      const key = [r.size, r.color].filter(Boolean).join(' · ') || '—';
      e.sizes[key] = (e.sizes[key] ?? 0) + 1;
      m.set(k, e);
    }
    return Array.from(m.values()).sort((a, b) => b.total - a.total);
  }, [rows]);

  async function update(r: PreorderRow, values: Partial<Pick<PreorderRow, 'status' | 'admin_note'>>) {
    setRows(all => all.map(x => (x.id === r.id ? { ...x, ...values } : x)));
    const { error } = await supabaseBrowser().from('preorders').update(values).eq('id', r.id);
    if (error) { setError('השמירה נכשלה.'); load(); }
  }
  async function remove(r: PreorderRow) {
    if (!window.confirm(`למחוק את הבקשה של ${r.name}?`)) return;
    const { error } = await supabaseBrowser().from('preorders').delete().eq('id', r.id);
    if (error) { setError('המחיקה נכשלה.'); return; }
    setRows(all => all.filter(x => x.id !== r.id));
  }

  return (
    <section>
      <header className="adm-head">
        <div><h1>הזמנות מוקדמות</h1><p>בקשות ששוריינו על מוצרים במצב "בקרוב". מסמנים מצב אחרי שיצרתם קשר.</p></div>
        <button className="adm-btn" onClick={load} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> רענון</button>
      </header>
      {error && <p className="adm-error" role="alert">{error}</p>}

      {summary.length > 0 && (
        <div className="adm-pre-summary">
          {summary.map(s => (
            <div key={s.name}>
              <b>{s.name}</b><strong>{s.total}</strong>
              <small dir="ltr">{Object.entries(s.sizes).map(([k, n]) => `${k} ×${n}`).join('   ')}</small>
            </div>
          ))}
        </div>
      )}

      <div className="adm-chips">
        {(['open', 'all', ...STATUSES] as const).map(f => (
          <button key={f} className={filter === f ? 'is-on' : ''} onClick={() => setFilter(f)}>
            {f === 'open' ? 'פתוחות' : f === 'all' ? 'הכול' : PREORDER_STATUS_LABEL[f]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="adm-empty">{loading ? 'טוענים…' : 'אין בקשות כאן עדיין.'}</div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table adm-pre">
            <thead><tr><th>מתי</th><th>מוצר</th><th>מידה / צבע</th><th>שם</th><th>טלפון</th><th>מצב</th><th>הערה</th><th /></tr></thead>
            <tbody>
              {shown.map(r => (
                <tr key={r.id} className={r.status === 'new' ? 'is-new' : ''}>
                  <td className="muted">{when(r.created_at)}</td>
                  <td dir="ltr">{r.product_name}</td>
                  <td dir="ltr">{[r.size, r.color].filter(Boolean).join(' · ') || '—'}</td>
                  <td>{r.name}</td>
                  <td>
                    <div className="adm-pre-contact">
                      <a href={`tel:${r.phone}`} dir="ltr"><Phone size={13} /> {r.phone}</a>
                      <a href={`https://wa.me/${intl(r.phone)}`} target="_blank" rel="noreferrer" aria-label="וואטסאפ"><MessageCircle size={14} /></a>
                    </div>
                  </td>
                  <td>
                    <select className={`adm-pre-status s-${r.status}`} value={r.status} onChange={e => update(r, { status: e.target.value as PreorderStatus })}>
                      {STATUSES.map(s => <option key={s} value={s}>{PREORDER_STATUS_LABEL[s]}</option>)}
                    </select>
                  </td>
                  <td><input className="adm-pre-note" defaultValue={r.admin_note} placeholder="—" onBlur={e => e.target.value !== r.admin_note && update(r, { admin_note: e.target.value })} /></td>
                  <td><button className="adm-icon" onClick={() => remove(r)} aria-label="מחיקה"><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
