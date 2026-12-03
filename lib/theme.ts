/*
 * Fonts the owner can choose in the admin → עיצוב. The choice is saved in store_settings ("theme")
 * and applied to the storefront as two CSS variables.
 */
type Font = { name: string; stack: string; italic: boolean; note: string };

const serif = (n: string) => `'${n}', Georgia, 'Times New Roman', serif`;
const sans = (n: string) => `'${n}', system-ui, -apple-system, sans-serif`;

/** Headings, product names and the logo. */
export const DISPLAY_FONTS = {
  'bodoni-moda': { name: 'Bodoni Moda', stack: serif('Bodoni Moda Variable'), italic: true, note: 'מגזין אופנה קלאסי' },
  'cormorant': { name: 'Cormorant Garamond', stack: serif('Cormorant Garamond Variable'), italic: true, note: 'עדין ויוקרתי' },
  'playfair': { name: 'Playfair Display', stack: serif('Playfair Display Variable'), italic: true, note: 'אלגנטי ונוכח' },
  'instrument-serif': { name: 'Instrument Serif', stack: serif('Instrument Serif'), italic: true, note: 'אטלייה עכשווי' },
  'fraunces': { name: 'Fraunces', stack: serif('Fraunces Variable'), italic: true, note: 'חם ורך' },
  'dm-serif': { name: 'DM Serif Display', stack: serif('DM Serif Display'), italic: true, note: 'כותרות חזקות' },
  'bebas': { name: 'Bebas Neue', stack: sans('Bebas Neue'), italic: false, note: 'סטריט, אותיות גדולות' },
  'syne': { name: 'Syne', stack: sans('Syne Variable'), italic: false, note: 'אורבני ונועז' },
  'archivo': { name: 'Archivo', stack: sans('Archivo Variable'), italic: true, note: 'ספורטיבי ונקי' },
  'outfit': { name: 'Outfit', stack: sans('Outfit Variable'), italic: false, note: 'מינימלי ועגול' },
  'manrope': { name: 'Manrope', stack: sans('Manrope Variable'), italic: false, note: 'מודרני ומדויק' },
  'cinzel': { name: 'Cinzel', stack: serif('Cinzel Variable'), italic: false, note: 'אותיות רומיות, יוקרתי' },
  'italiana': { name: 'Italiana', stack: serif('Italiana'), italic: false, note: 'דק ואלגנטי' },
  'marcellus': { name: 'Marcellus', stack: serif('Marcellus'), italic: false, note: 'קלאסי ושקט' },
  'prata': { name: 'Prata', stack: serif('Prata'), italic: false, note: 'סריף מגזיני' },
  'libre-baskerville': { name: 'Libre Baskerville', stack: serif('Libre Baskerville Variable'), italic: true, note: 'ספרותי ובוגר' },
  'abril': { name: 'Abril Fatface', stack: serif('Abril Fatface'), italic: false, note: 'שער מגזין, עבה' },
  'gloock': { name: 'Gloock', stack: serif('Gloock'), italic: false, note: 'סריף חד ודרמטי' },
  'yeseva': { name: 'Yeseva One', stack: serif('Yeseva One'), italic: false, note: 'נשי ורך' },
  'anton': { name: 'Anton', stack: sans('Anton'), italic: false, note: 'סטריט צפוף וגבוה' },
  'oswald': { name: 'Oswald', stack: sans('Oswald Variable'), italic: false, note: 'צר וחזק' },
  'archivo-black': { name: 'Archivo Black', stack: sans('Archivo Black'), italic: false, note: 'עבה ונוכח' },
  'unbounded': { name: 'Unbounded', stack: sans('Unbounded Variable'), italic: false, note: 'רחב ועתידני' },
  'big-shoulders': { name: 'Big Shoulders', stack: sans('Big Shoulders Display Variable'), italic: false, note: 'תעשייתי, שיקגו' },
  'space-grotesk': { name: 'Space Grotesk', stack: sans('Space Grotesk Variable'), italic: false, note: 'טכנולוגי ואופנתי' },
  'league-spartan': { name: 'League Spartan', stack: sans('League Spartan Variable'), italic: false, note: 'גאומטרי ועבה' },
  'tenor': { name: 'Tenor Sans', stack: sans('Tenor Sans'), italic: false, note: 'בוטיק, עדין' },
  'lora': { name: 'Lora', stack: serif('Lora Variable'), italic: true, note: 'סריף רך וקלאסי' },
  'eb-garamond': { name: 'EB Garamond', stack: serif('EB Garamond Variable'), italic: true, note: 'גרמונד ספרותי' },
  'libre-caslon': { name: 'Libre Caslon', stack: serif('Libre Caslon Text'), italic: true, note: 'קסלון אנגלי ותיק' },
  'rozha': { name: 'Rozha One', stack: serif('Rozha One'), italic: false, note: 'דידונה עבה ומגזינית' },
  'alfa-slab': { name: 'Alfa Slab One', stack: serif('Alfa Slab One'), italic: false, note: 'סלאב כבד, וינטג׳' },
  'righteous': { name: 'Righteous', stack: sans('Righteous'), italic: false, note: 'רטרו שנות ה־70' },
  'poiret': { name: 'Poiret One', stack: sans('Poiret One'), italic: false, note: 'ארט־דקו דק' },
  'limelight': { name: 'Limelight', stack: serif('Limelight'), italic: false, note: 'הוליווד ישנה' },
  'teko': { name: 'Teko', stack: sans('Teko Variable'), italic: false, note: 'ספורטיבי וצר' },
  'bricolage': { name: 'Bricolage Grotesque', stack: sans('Bricolage Grotesque Variable'), italic: false, note: 'גרוטסק עכשווי עם אופי' },
} satisfies Record<string, Font>;

/** Everything else: menus, prices, buttons, text. */
export const BODY_FONTS = {
  'jost': { name: 'Jost', stack: sans('Jost Variable'), italic: true, note: 'גאומטרי ונקי' },
  'montserrat': { name: 'Montserrat', stack: sans('Montserrat Variable'), italic: true, note: 'רחב וברור' },
  'inter': { name: 'Inter', stack: sans('Inter Variable'), italic: true, note: 'קריא במיוחד' },
  'instrument-sans': { name: 'Instrument Sans', stack: sans('Instrument Sans Variable'), italic: true, note: 'צר ואופנתי' },
  'dm-sans': { name: 'DM Sans', stack: sans('DM Sans Variable'), italic: true, note: 'ידידותי' },
  'manrope': { name: 'Manrope', stack: sans('Manrope Variable'), italic: false, note: 'מודרני ומדויק' },
  'poppins': { name: 'Poppins', stack: sans('Poppins'), italic: true, note: 'עגול ופופולרי' },
  'lato': { name: 'Lato', stack: sans('Lato'), italic: true, note: 'חם וקלאסי' },
  'raleway': { name: 'Raleway', stack: sans('Raleway Variable'), italic: true, note: 'אלגנטי ודק' },
  'work-sans': { name: 'Work Sans', stack: sans('Work Sans Variable'), italic: true, note: 'עבודה, נקי' },
  'karla': { name: 'Karla', stack: sans('Karla Variable'), italic: true, note: 'קומפקטי וחברי' },
  'nunito-sans': { name: 'Nunito Sans', stack: sans('Nunito Sans Variable'), italic: true, note: 'רך וקריא' },
  'open-sans': { name: 'Open Sans', stack: sans('Open Sans Variable'), italic: true, note: 'ניטרלי וקריא מאוד' },
  'urbanist': { name: 'Urbanist', stack: sans('Urbanist Variable'), italic: true, note: 'אורבני מודרני' },
  'plus-jakarta': { name: 'Plus Jakarta Sans', stack: sans('Plus Jakarta Sans Variable'), italic: true, note: 'סטארטאפ אופנתי' },
  'figtree': { name: 'Figtree', stack: sans('Figtree Variable'), italic: true, note: 'בהיר וידידותי' },
  'josefin-sans': { name: 'Josefin Sans', stack: sans('Josefin Sans Variable'), italic: true, note: 'וינטג׳ גאומטרי' },
  'sora': { name: 'Sora', stack: sans('Sora Variable'), italic: false, note: 'טכנולוגי ורחב' },
  'lexend': { name: 'Lexend', stack: sans('Lexend Variable'), italic: false, note: 'קריאות מקסימלית' },
  'space-grotesk': { name: 'Space Grotesk', stack: sans('Space Grotesk Variable'), italic: false, note: 'טכנולוגי ואופנתי' },
  'tenor': { name: 'Tenor Sans', stack: sans('Tenor Sans'), italic: false, note: 'בוטיק, עדין' },
  'roboto': { name: 'Roboto', stack: sans('Roboto Variable'), italic: true, note: 'ניטרלי ומוכר' },
  'mulish': { name: 'Mulish', stack: sans('Mulish Variable'), italic: true, note: 'מינימליסטי ונקי' },
  'rubik': { name: 'Rubik', stack: sans('Rubik Variable'), italic: true, note: 'עגלגל, תומך גם בעברית' },
  'ibm-plex': { name: 'IBM Plex Sans', stack: sans('IBM Plex Sans'), italic: true, note: 'הנדסי ומדויק' },
  'quicksand': { name: 'Quicksand', stack: sans('Quicksand Variable'), italic: false, note: 'עגול וקליל' },
} satisfies Record<string, Font>;

export type DisplayFontId = keyof typeof DISPLAY_FONTS;
export type BodyFontId = keyof typeof BODY_FONTS;
export type Theme = { display: DisplayFontId; body: BodyFontId };

/** Ready-made combinations that sit well together. */
export const FONT_PAIRS: { id: string; name: string; display: DisplayFontId; body: BodyFontId }[] = [
  { id: 'editorial', name: 'Editorial', display: 'bodoni-moda', body: 'jost' },
  { id: 'couture', name: 'Couture', display: 'cormorant', body: 'montserrat' },
  { id: 'magazine', name: 'Magazine', display: 'playfair', body: 'inter' },
  { id: 'atelier', name: 'Atelier', display: 'instrument-serif', body: 'instrument-sans' },
  { id: 'warm', name: 'Warm', display: 'fraunces', body: 'dm-sans' },
  { id: 'gallery', name: 'Gallery', display: 'dm-serif', body: 'dm-sans' },
  { id: 'street', name: 'Street', display: 'bebas', body: 'dm-sans' },
  { id: 'urban', name: 'Urban', display: 'syne', body: 'inter' },
  { id: 'sport', name: 'Sport', display: 'archivo', body: 'inter' },
  { id: 'minimal', name: 'Minimal', display: 'outfit', body: 'inter' },
  { id: 'roman', name: 'Roman', display: 'cinzel', body: 'raleway' },
  { id: 'boutique', name: 'Boutique', display: 'italiana', body: 'tenor' },
  { id: 'vogue', name: 'Vogue', display: 'abril', body: 'lato' },
  { id: 'hype', name: 'Hype', display: 'anton', body: 'poppins' },
  { id: 'tech', name: 'Tech', display: 'space-grotesk', body: 'space-grotesk' },
  { id: 'wide', name: 'Wide', display: 'unbounded', body: 'figtree' },
  { id: 'classic', name: 'Classic', display: 'libre-baskerville', body: 'karla' },
  { id: 'industrial', name: 'Industrial', display: 'big-shoulders', body: 'work-sans' },
];

export const DEFAULT_THEME: Theme = { display: 'bodoni-moda', body: 'jost' };

/** Accepts whatever is stored and always returns a valid theme. */
export function readTheme(v: unknown): Theme {
  const t = (v ?? {}) as Partial<Record<keyof Theme, string>>;
  return {
    display: t.display && Object.hasOwn(DISPLAY_FONTS, t.display) ? (t.display as DisplayFontId) : DEFAULT_THEME.display,
    body: t.body && Object.hasOwn(BODY_FONTS, t.body) ? (t.body as BodyFontId) : DEFAULT_THEME.body,
  };
}

/** CSS variables for a theme — set on <html> (or on a preview box). */
export function themeVars(theme: Theme): Record<string, string> {
  const d = DISPLAY_FONTS[theme.display];
  return {
    '--font-display': d.stack,
    '--font-body': BODY_FONTS[theme.body].stack,
    // fonts with no true italic stay upright instead of being slanted by the browser
    '--display-italic': d.italic ? 'italic' : 'normal',
  };
}
