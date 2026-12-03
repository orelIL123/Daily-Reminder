'use client';

import { useEffect, useState } from 'react';
import { Check, ImagePlus, Plus, RotateCcw, X } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { loadSetting, saveSetting } from '@/lib/admin/settings';
import { DEFAULT_EDITORIAL, EDITORIAL_FONTS, TILE_LABELS, fontFor, readEditorial, type Editorial, type EditorialTile, type FontChoice } from '@/lib/editorial';
import { storeConfig } from '@/store.config';
import { readTheme, themeVars, type Theme } from '@/lib/theme';

/** The "Collection" section under the straight rail: its name, title, text, steps and fonts. */
export default function Collection() {
  const [saved, setSaved] = useState<Editorial | null>(null);
  const [e, setE] = useState<Editorial>(DEFAULT_EDITORIAL);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [newStep, setNewStep] = useState('');
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    loadSetting('theme').then(v => setTheme(readTheme(v))).catch(() => {});
    loadSetting('editorial').then(v => { const r = readEditorial(v); setSaved(r); setE(r); }).catch(() => setError('הטעינה נכשלה.'));
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(e);
  const set = <K extends keyof Editorial>(k: K, v: Editorial[K]) => { setE(s => ({ ...s, [k]: v })); setMsg(''); };

  async function save() {
    setBusy(true); setError(''); setMsg('');
    try {
      const clean = readEditorial(e);
      const now = await saveSetting('editorial', clean);
      setSaved(clean); setE(clean);
      setMsg(now ? 'נשמר — כבר באתר (רעננו את העמוד).' : 'נשמר — יופיע באתר תוך דקה.');
    } catch { setError('השמירה נכשלה. נסו שוב.'); }
    setBusy(false);
  }

  const tf = fontFor(e.titleFont), bf = fontFor(e.textFont);
  const tile = e.tiles.find(x => x.kind === 'image') ?? storeConfig.editorial.tiles[0];
  const [uploading, setUploading] = useState(-1);
  const setTile = (i: number, patch: Partial<EditorialTile>) => set('tiles', e.tiles.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function upload(i: number, file: File) {
    setError(''); setMsg('');
    const video = file.type.startsWith('video/');
    if (!video && !file.type.startsWith('image/')) return setError('אפשר להעלות תמונה או סרטון בלבד.');
    if (video && file.size > 50 * 1024 * 1024) return setError('הסרטון גדול מ־50MB. כדאי לכווץ אותו (למשל ב־HandBrake) ולנסות שוב.');
    setUploading(i);
    try {
      const body: Blob = video ? file : await toWebp(file);
      const ext = video ? (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') : 'webp';
      const path = `editorial/${i + 1}-${Date.now()}.${ext}`;
      const db = supabaseBrowser();
      const up = await db.storage.from('site-media').upload(path, body, { contentType: video ? file.type || 'video/mp4' : 'image/webp', cacheControl: '31536000' });
      if (up.error) throw up.error;
      const src = db.storage.from('site-media').getPublicUrl(path).data.publicUrl;
      setTile(i, { src, kind: video ? 'video' : 'image', focus: '50% 50%' });
      setMsg('הועלה — לחצו "שמירה ופרסום" כדי שיופיע באתר.');
    } catch { setError('ההעלאה נכשלה. נסו שוב.'); }
    setUploading(-1);
  }

  return (
    <>
      <div className="adm-head">
        <div><h1>קולקציה</h1><p>הסקשן "{e.eyebrow || 'Collection'}" שמתחת למסילה הישרה — שם, כותרת, תיאור וגופנים.</p></div>
        <div className="adm-head-actions">
          {dirty && <button className="adm-btn" onClick={() => setE(saved!)}>ביטול</button>}
          <button className="adm-btn adm-btn-dark" onClick={save} disabled={!dirty || busy}>{busy ? 'שומרים…' : 'שמירה ופרסום'}</button>
        </div>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      {msg && <p className="adm-ok" role="status"><Check size={15} /> {msg}</p>}

      <div className="adm-design">
        <div>
          <div className="adm-form">
            <label className="span2">שם הקולקציה (מופיע גם בתפריט העליון)<input dir="ltr" value={e.eyebrow} maxLength={60} onChange={x => set('eyebrow', x.target.value)} placeholder="Collection 02" /></label>
            <label className="span2">כותרת<input dir="ltr" value={e.title} maxLength={120} onChange={x => set('title', x.target.value)} placeholder="The Layered Tee" /></label>
            <label className="span2">תיאור<textarea dir="ltr" rows={5} value={e.text} maxLength={1200} onChange={x => set('text', x.target.value)} /></label>
            <label>גופן לכותרת
              <FontSelect value={e.titleFont} onChange={v => set('titleFont', v)} />
            </label>
            <label>גופן לתיאור ולשם הקולקציה
              <FontSelect value={e.textFont} onChange={v => set('textFont', v)} />
            </label>
          </div>
          <h3 className="adm-h3">שלבים (השורה הקטנה למטה)</h3>
          <div className="adm-tags">
            {e.steps.map((s, i) => (
              <button key={`${i}-${s}`} className="is-on" onClick={() => set('steps', e.steps.filter((_, j) => j !== i))} dir="ltr">{s} <X size={12} /></button>
            ))}
            {e.steps.length < 6 && (
              <>
                <input dir="ltr" value={newStep} maxLength={40} onChange={x => setNewStep(x.target.value)} placeholder="שלב חדש + Enter"
                  onKeyDown={x => { if (x.key === 'Enter' && newStep.trim()) { x.preventDefault(); set('steps', [...e.steps, newStep.trim()]); setNewStep(''); } }} />
                <button onClick={() => { if (newStep.trim()) { set('steps', [...e.steps, newStep.trim()]); setNewStep(''); } }}><Plus size={12} /></button>
              </>
            )}
          </div>
          <p className="adm-note">משאירים שדה ריק כדי להסתיר אותו.</p>

          <h3 className="adm-h3">תמונות וסרטון</h3>
          <p className="adm-note">5 המקומות בסקשן: שתי תמונות גדולות ושלוש קטנות. בכל מקום אפשר לשים תמונה או סרטון (עד 50MB, MP4 עדיף). סרטון מתנגן אוטומטית, בלי קול ובלולאה.</p>
          <div className="adm-ed-media">
            {e.tiles.map((x, i) => (
              <div key={i} className="adm-ed-slot">
                <div className={`adm-ed-thumb ${i < 2 ? 'is-tall' : ''}`}>
                  {x.kind === 'video' ? <video src={x.src} muted loop autoPlay playsInline /> : <img src={x.src} alt="" />}
                  {uploading === i && <span className="adm-ed-busy">מעלים…</span>}
                </div>
                <b>{TILE_LABELS[i]}{x.kind === 'video' && ' · סרטון'}</b>
                <label className="adm-btn adm-ed-pick">
                  <ImagePlus size={14} /> החלפה
                  <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" hidden disabled={uploading >= 0}
                    onChange={ev => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) upload(i, f); }} />
                </label>
                {x.src !== DEFAULT_EDITORIAL.tiles[i]?.src && (
                  <button className="adm-btn" onClick={() => setTile(i, DEFAULT_EDITORIAL.tiles[i])}><RotateCcw size={13} /> המקורית</button>
                )}
                <input dir="ltr" value={x.alt} maxLength={160} onChange={ev => setTile(i, { alt: ev.target.value })} placeholder="תיאור קצר (לנגישות ולגוגל)" />
              </div>
            ))}
          </div>

          <h3 className="adm-h3">השורה בתחתית עמוד הבית</h3>
          <div className="adm-form">
            <label className="span2">טקסט<textarea dir="ltr" rows={2} value={e.about} maxLength={300} onChange={x => set('about', x.target.value)} placeholder="Considered essentials, made to move with you. Designed in Tel Aviv." /></label>
            <label className="span2">קרדיט קטן מתחת (ריק = מוסתר)<input dir="ltr" value={e.credit} maxLength={80} onChange={x => set('credit', x.target.value)} placeholder="Design by NK" /></label>
          </div>
        </div>

        <div className="adm-preview adm-ed-preview" dir="ltr" aria-label="תצוגה מקדימה" style={theme ? (themeVars(theme) as React.CSSProperties) : undefined}>
          {tile && <img src={tile.src} alt="" />}
          {e.eyebrow && <p className="adm-ed-eyebrow" style={bf ? { fontFamily: bf.stack } : undefined}>{e.eyebrow}</p>}
          {e.title && <h4 style={tf ? { fontFamily: tf.stack, fontStyle: tf.italic ? 'italic' : 'normal' } : undefined}>{e.title}</h4>}
          {e.text && <p className="adm-preview-text" style={bf ? { fontFamily: bf.stack } : undefined}>{e.text}</p>}
          {e.steps.length > 0 && <ol className="adm-ed-steps" style={bf ? { fontFamily: bf.stack } : undefined}>{e.steps.map((s, i) => <li key={i}><i>0{i + 1}</i> {s}</li>)}</ol>}
        </div>
      </div>
    </>
  );
}

function FontSelect({ value, onChange }: { value: FontChoice; onChange: (v: FontChoice) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value as FontChoice)}>
      <option value="">הגופן של האתר (ברירת מחדל)</option>
      <optgroup label="גופני כותרת">
        {EDITORIAL_FONTS.filter(f => f.id.startsWith('d:')).map(f => <option key={f.id} value={f.id}>{f.name} — {f.note}</option>)}
      </optgroup>
      <optgroup label="גופני טקסט">
        {EDITORIAL_FONTS.filter(f => f.id.startsWith('b:')).map(f => <option key={f.id} value={f.id}>{f.name} — {f.note}</option>)}
      </optgroup>
    </select>
  );
}

/** Photos are stored as WebP, at most 2000px on the long side. */
async function toWebp(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('encode'))), 'image/webp', 0.86));
}
