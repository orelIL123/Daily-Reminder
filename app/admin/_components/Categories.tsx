'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { publishNow } from '@/lib/admin/settings';
import CategoryIcon, { ICONS, ICON_IDS, iconFor, type IconId } from '@/components/CategoryIcon';
import type { Category } from '@/lib/admin/types';

type Row = Required<Pick<Category, 'id' | 'slug' | 'name_he' | 'name_en' | 'sort_order' | 'is_active' | 'show_in_nav'>> & { icon: string; products: { count: number }[] };
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

/** Categories: names, the icon shown in the site's category strip and menu, order and visibility. */
export default function Categories() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabaseBrowser().from('categories')
      .select('id, slug, name_he, name_en, icon, sort_order, is_active, show_in_nav, products(count)').order('sort_order');
    if (error) setError('טעינת הקטגוריות נכשלה.');
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function after(text: string) {
    const now = await publishNow();
    setMsg(`${text} ${now ? 'האתר עודכן.' : 'יופיע באתר תוך דקה.'}`);
    load();
  }

  async function move(i: number, d: -1 | 1) {
    const a = rows[i], b = rows[i + d];
    if (!a || !b) return;
    setError(''); setMsg('');
    const db = supabaseBrowser();
    const r1 = await db.from('categories').update({ sort_order: b.sort_order }).eq('id', a.id);
    const r2 = await db.from('categories').update({ sort_order: a.sort_order === b.sort_order ? a.sort_order + d : a.sort_order }).eq('id', b.id);
    if (r1.error || r2.error) { setError('שינוי הסדר נכשל.'); return; }
    after('הסדר נשמר.');
  }

  async function toggle(r: Row, key: 'is_active' | 'show_in_nav') {
    setError(''); setMsg('');
    const { error } = await supabaseBrowser().from('categories').update({ [key]: !r[key] }).eq('id', r.id);
    if (error) { setError('השמירה נכשלה.'); return; }
    after('נשמר.');
  }

  return (
    <section>
      <header className="adm-head">
        <div><h1>קטגוריות</h1><p>השמות, האייקון שמופיע באתר (בפס הקטגוריות ובתפריט), הסדר ומה מוצג.</p></div>
        <div className="adm-head-actions">
          <button className="adm-btn" onClick={load} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> רענון</button>
          <button className="adm-btn adm-btn-dark" onClick={() => setEditing('new')}><Plus size={16} /> קטגוריה חדשה</button>
        </div>
      </header>
      {error && <p className="adm-error" role="alert">{error}</p>}
      {msg && <p className="adm-ok" role="status"><Check size={15} /> {msg}</p>}

      <div className="adm-cats">
        {rows.map((r, i) => (
          <div key={r.id} className={`adm-cat ${r.is_active ? '' : 'is-off'}`}>
            <div className="adm-cat-order">
              <button className="adm-icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="למעלה"><ArrowUp size={14} /></button>
              <button className="adm-icon" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="למטה"><ArrowDown size={14} /></button>
            </div>
            <button className="adm-cat-icon" onClick={() => setEditing(r)} title="החלפת אייקון"><CategoryIcon slug={r.slug} icon={r.icon} size={34} /></button>
            <button className="adm-cat-main" onClick={() => setEditing(r)}>
              <b>{r.name_he}</b>
              <small dir="ltr">{r.name_en} · /{r.slug}</small>
              <small>{r.products?.[0]?.count ?? 0} מוצרים</small>
            </button>
            <label className="adm-mini-switch"><input type="checkbox" checked={r.is_active} onChange={() => toggle(r, 'is_active')} /> פעילה</label>
            <label className="adm-mini-switch"><input type="checkbox" checked={r.show_in_nav} onChange={() => toggle(r, 'show_in_nav')} /> בתפריט ובפס</label>
          </div>
        ))}
      </div>

      {editing && (
        <CategoryForm row={editing === 'new' ? null : editing} nextSort={Math.max(0, ...rows.map(r => r.sort_order)) + 1}
          onClose={saved => { setEditing(null); if (saved) after(saved); }} />
      )}
    </section>
  );
}

function CategoryForm({ row, nextSort, onClose }: { row: Row | null; nextSort: number; onClose: (saved?: string) => void }) {
  const [nameHe, setNameHe] = useState(row?.name_he ?? '');
  const [nameEn, setNameEn] = useState(row?.name_en ?? '');
  const [icon, setIcon] = useState<IconId>(iconFor(row?.slug ?? '', row?.icon));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const count = row?.products?.[0]?.count ?? 0;

  async function save() {
    setError('');
    if (!nameHe.trim() || !nameEn.trim()) { setError('נא למלא שם בעברית ובאנגלית.'); return; }
    setBusy(true);
    const db = supabaseBrowser();
    const values = { name_he: nameHe.trim(), name_en: nameEn.trim(), icon };
    const res = row
      ? await db.from('categories').update(values).eq('id', row.id)
      : await db.from('categories').insert({ ...values, slug: slugify(nameEn) || `cat-${Date.now().toString(36)}`, sort_order: nextSort, is_active: true, show_in_nav: true });
    setBusy(false);
    if (res.error) { setError(res.error.code === '23505' ? 'כבר יש קטגוריה עם השם הזה באנגלית.' : 'השמירה נכשלה.'); return; }
    onClose(row ? 'הקטגוריה נשמרה.' : 'הקטגוריה נוספה.');
  }

  async function remove() {
    if (!row || count > 0) return;
    if (!window.confirm(`למחוק את הקטגוריה "${row.name_he}"?`)) return;
    setBusy(true);
    const { error } = await supabaseBrowser().from('categories').delete().eq('id', row.id);
    setBusy(false);
    if (error) { setError('המחיקה נכשלה.'); return; }
    onClose('הקטגוריה נמחקה.');
  }

  return (
    <div className="adm-panel-backdrop" onClick={() => !busy && onClose()}>
      <aside className="adm-panel" onClick={e => e.stopPropagation()} role="dialog" aria-label={row ? row.name_he : 'קטגוריה חדשה'}>
        <header>
          <div><h2>{row ? 'עריכת קטגוריה' : 'קטגוריה חדשה'}</h2>{row && <small>/{row.slug}</small>}</div>
          <button className="adm-icon" onClick={() => onClose()} aria-label="סגירה"><X size={18} /></button>
        </header>
        <div className="adm-form">
          <label>שם בעברית (לניהול)<input value={nameHe} onChange={e => setNameHe(e.target.value)} placeholder="ג׳ינסים" /></label>
          <label>שם באנגלית (באתר)<input value={nameEn} onChange={e => setNameEn(e.target.value)} dir="ltr" placeholder="Jeans" /></label>
        </div>
        <h3>אייקון</h3>
        <p className="adm-note">האייקון מופיע מעל שם הקטגוריה באתר, באותו צבע של שאר האייקונים.</p>
        <div className="adm-icon-grid" role="radiogroup" aria-label="אייקון">
          {ICON_IDS.map(id => (
            <button key={id} type="button" role="radio" aria-checked={icon === id} className={icon === id ? 'is-on' : ''} onClick={() => setIcon(id)}>
              <CategoryIcon icon={id} size={34} />
              <span>{ICONS[id].label}</span>
            </button>
          ))}
        </div>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <footer className="adm-panel-foot">
          {row && <button className="adm-btn adm-btn-danger" disabled={busy || count > 0} onClick={remove} title={count > 0 ? 'יש מוצרים בקטגוריה — העבירו אותם קודם' : ''}><Trash2 size={15} /> מחיקה</button>}
          <span className="grow">{row && count > 0 ? `${count} מוצרים בקטגוריה` : ''}</span>
          <button className="adm-btn" onClick={() => onClose()} disabled={busy}>ביטול</button>
          <button className="adm-btn adm-btn-dark" onClick={save} disabled={busy}>{busy ? 'שומרים…' : 'שמירה'}</button>
        </footer>
      </aside>
    </div>
  );
}
