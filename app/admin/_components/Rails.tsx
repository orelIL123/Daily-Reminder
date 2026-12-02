'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react';
import { loadSetting, saveSetting } from '@/lib/admin/settings';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { DEFAULT_RAILS, RAIL_MAX, onRail, readRails, type RailKey, type RailSettings } from '@/lib/rails';
import { storeConfig } from '@/store.config';

type Item = { id: string; name_he: string; name_en: string; front?: string };
const RAILS: { key: RailKey; title: string; note: string }[] = [
  { key: 'curved', title: 'המסילה המעוגלת (ראש העמוד)', note: 'המסילה התלת־ממדית הראשונה באתר.' },
  { key: 'straight', title: 'המסילה הישרה (מתחת)', note: 'המסילה הישרה עם הבגדים מהצד.' },
];

/** Which pieces hang on each rail — at most RAIL_MAX each, so the home page stays fast. */
export default function Rails() {
  const [items, setItems] = useState<Item[]>([]);
  const [saved, setSaved] = useState<RailSettings | null>(null);
  const [rails, setRails] = useState<RailSettings>(DEFAULT_RAILS);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadSetting('rails').then(v => { const r = readRails(v); setSaved(r); setRails(r); }).catch(() => setError('הטעינה נכשלה.'));
    supabaseBrowser().from('products').select('id, name_he, name_en, images:product_images(view, url, color), category:categories(slug)').eq('status', 'active').order('sort_order')
      .then(({ data }) => setItems(((data ?? []) as unknown as { id: string; name_he: string; name_en: string; images: { view: string; url: string; color: string }[]; category: { slug: string } | null }[])
        .filter(p => onRail(p.category?.slug))
        .map(p => ({ id: p.id, name_he: p.name_he, name_en: p.name_en, front: p.images.find(i => i.view === 'front' && !i.color)?.url }))));
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(rails);
  const byId = useMemo(() => new Map(items.map(i => [i.id, i])), [items]);
  const layout = storeConfig.rail.layout;

  function set(key: RailKey, patch: Partial<RailSettings[RailKey]>) {
    setMsg('');
    setRails(r => ({ ...r, [key]: { ...r[key], ...patch } }));
  }
  function toggle(key: RailKey, id: string) {
    const ids = rails[key].ids;
    if (ids.includes(id)) set(key, { ids: ids.filter(x => x !== id) });
    else if (ids.length < RAIL_MAX) set(key, { ids: [...ids, id] });
  }
  function move(key: RailKey, i: number, d: -1 | 1) {
    const ids = [...rails[key].ids];
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    set(key, { ids });
  }

  async function save() {
    setBusy(true); setError(''); setMsg('');
    try {
      const clean: RailSettings = {
        curved: { ...rails.curved, ids: rails.curved.ids.filter(id => byId.has(id)) },
        straight: { ...rails.straight, ids: rails.straight.ids.filter(id => byId.has(id)) },
      };
      const now = await saveSetting('rails', clean);
      setSaved(clean); setRails(clean);
      setMsg(now ? 'נשמר — המסילות כבר מעודכנות באתר.' : 'נשמר — יופיע באתר תוך דקה.');
    } catch { setError('השמירה נכשלה. נסו שוב.'); }
    setBusy(false);
  }

  return (
    <>
      <div className="adm-head">
        <div><h1>מסילות</h1><p>מה תלוי על כל מסילה. עד {RAIL_MAX} בגדים בכל מסילה, כדי שהאתר יישאר מהיר. על המסילות תלויות רק חולצות, קפוצ׳ונים ומכנסיים. כל שאר הפריטים מופיעים בקטלוג שמתחת.</p></div>
        <div className="adm-head-actions">
          {dirty && <button className="adm-btn" onClick={() => setRails(saved!)}>ביטול</button>}
          <button className="adm-btn adm-btn-dark" onClick={save} disabled={!dirty || busy}>{busy ? 'שומרים…' : 'שמירה ופרסום'}</button>
        </div>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      {msg && <p className="adm-ok" role="status"><Check size={15} /> {msg}</p>}

      <div className="adm-rails">
        {RAILS.filter(r => layout === 'both' || r.key === 'curved').map(r => {
          const c = rails[r.key];
          const auto = c.mode === 'auto';
          const autoCount = Math.min(items.length, RAIL_MAX);
          return (
            <section key={r.key} className="adm-rail">
              <header>
                <div><h3 className="adm-h3">{r.title}</h3><p className="adm-note">{r.note}</p></div>
                <span className={`adm-rail-count ${!auto && c.ids.length >= RAIL_MAX ? 'is-full' : ''}`}>{auto ? autoCount : c.ids.length}/{RAIL_MAX}</span>
              </header>
              <div className="adm-chips">
                <button className={auto ? 'is-on' : ''} onClick={() => set(r.key, { mode: 'auto' })}>ברירת מחדל — {RAIL_MAX} הראשונים לפי סדר המוצרים</button>
                <button className={!auto ? 'is-on' : ''} onClick={() => set(r.key, { mode: 'custom', ids: c.ids.length ? c.ids : items.slice(0, RAIL_MAX).map(i => i.id) })}>בחירה ידנית</button>
              </div>

              {auto ? (
                <p className="adm-note">
                  {items.length > RAIL_MAX
                    ? `יש ${items.length} חולצות, קפוצ׳ונים ומכנסיים פעילים — על המסילה יופיעו ${RAIL_MAX} הראשונים לפי הסדר בלשונית מוצרים. השאר מופיעים רק בקטלוג.`
                    : `כל ${items.length} הפריטים האלה מופיעים על המסילה, לפי הסדר בלשונית מוצרים.`}
                </p>
              ) : (
                <>
                  {c.ids.length > 0 && (
                    <ol className="adm-rail-order">
                      {c.ids.map((id, i) => {
                        const it = byId.get(id);
                        if (!it) return null;
                        return (
                          <li key={id}>
                            <span className="adm-rail-n">{i + 1}</span>
                            {it.front && <img src={it.front} alt="" />}
                            <b>{it.name_he}</b>
                            <button className="adm-icon" onClick={() => move(r.key, i, -1)} disabled={i === 0} aria-label="קודם"><ArrowUp size={13} /></button>
                            <button className="adm-icon" onClick={() => move(r.key, i, 1)} disabled={i === c.ids.length - 1} aria-label="אחרי"><ArrowDown size={13} /></button>
                            <button className="adm-icon" onClick={() => toggle(r.key, id)} aria-label="הורדה מהמסילה"><X size={13} /></button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  <p className="adm-note">לחצו על בגד כדי להוסיף או להוריד אותו. הסדר על המסילה הוא הסדר ברשימה למעלה.</p>
                  <div className="adm-rail-pick">
                    {items.map(it => {
                      const on = c.ids.includes(it.id);
                      const full = !on && c.ids.length >= RAIL_MAX;
                      return (
                        <button key={it.id} className={on ? 'is-on' : ''} disabled={full} onClick={() => toggle(r.key, it.id)} title={full ? `המסילה מלאה (${RAIL_MAX})` : ''}>
                          {it.front && <img src={it.front} alt="" />}
                          <span>{it.name_he}</span>
                          {on && <i><Check size={12} /></i>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
