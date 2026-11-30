'use client';

import { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { loadSetting, saveSetting } from '@/lib/admin/settings';
import { DEFAULT_EDITORIAL, EDITORIAL_FONTS, fontFor, readEditorial, type Editorial, type FontChoice } from '@/lib/editorial';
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
  const tile = storeConfig.editorial.tiles[0];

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
          <p className="adm-note">משאירים שדה ריק כדי להסתיר אותו. התמונות של הסקשן קבועות כרגע.</p>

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
