import { storeConfig } from '@/store.config';
import { BODY_FONTS, DISPLAY_FONTS } from './theme';

/*
 * The "behind the collection" section under the straight rail. The owner edits it in the admin → עיצוב;
 * saved in store_settings ("editorial"). The photos / video can be replaced there too (bucket site-media).
 */
export type FontChoice = '' | `d:${keyof typeof DISPLAY_FONTS}` | `b:${keyof typeof BODY_FONTS}`;
export type Editorial = {
  /** The collection's name, e.g. "Collection 02". Also shown in the menu. */
  eyebrow: string;
  title: string;
  text: string;
  steps: string[];
  /** '' = the site's own fonts */
  titleFont: FontChoice;
  textFont: FontChoice;
  /** The short line near the bottom of the home page. */
  about: string;
  /** A small credit under it, e.g. "Design by NK". Empty = hidden. */
  credit: string;
  /** The 5 pictures of the section: two big ones, then three small ones. A slot can hold a video. */
  tiles: EditorialTile[];
};
export type EditorialTile = { src: string; alt: string; focus: string; kind: 'image' | 'video' };
export const TILE_COUNT = 5;
export const TILE_LABELS = ['תמונה גדולה ראשונה', 'תמונה גדולה שנייה', 'פרט 1', 'פרט 2', 'פרט 3'];
const DEFAULT_TILES: EditorialTile[] = storeConfig.editorial.tiles.slice(0, TILE_COUNT).map(t => ({ src: t.src, alt: t.alt, focus: t.focus, kind: 'image' as const }));
export const isVideo = (src: string) => /\.(mp4|webm|mov)(\?|$)/i.test(src);

export const DEFAULT_EDITORIAL: Editorial = {
  eyebrow: storeConfig.editorial.eyebrow,
  title: storeConfig.editorial.title,
  text: storeConfig.editorial.text,
  steps: storeConfig.editorial.steps,
  titleFont: '',
  textFont: '',
  about: storeConfig.brand.footerNote.en,
  credit: 'Design by NK',
  tiles: DEFAULT_TILES,
};

/** Every font the section can use: the site's display fonts and body fonts. */
export const EDITORIAL_FONTS: { id: Exclude<FontChoice, ''>; name: string; note: string; stack: string; italic: boolean }[] = [
  ...Object.entries(DISPLAY_FONTS).map(([id, f]) => ({ id: `d:${id}` as const, name: f.name, note: f.note, stack: f.stack, italic: f.italic })),
  ...Object.entries(BODY_FONTS).map(([id, f]) => ({ id: `b:${id}` as const, name: f.name, note: f.note, stack: f.stack, italic: f.italic })),
] as { id: Exclude<FontChoice, ''>; name: string; note: string; stack: string; italic: boolean }[];

export function fontFor(choice: FontChoice) {
  return choice ? EDITORIAL_FONTS.find(f => f.id === choice) ?? null : null;
}

const str = (v: unknown, max: number, fallback: string) => (typeof v === 'string' ? v.slice(0, max) : fallback);
const font = (v: unknown): FontChoice => (typeof v === 'string' && EDITORIAL_FONTS.some(f => f.id === v) ? (v as FontChoice) : '');

/** Accepts whatever is stored and always returns a valid section. */
export function readEditorial(v: unknown): Editorial {
  const e = (v ?? {}) as Record<string, unknown>;
  return {
    eyebrow: str(e.eyebrow, 60, DEFAULT_EDITORIAL.eyebrow),
    title: str(e.title, 120, DEFAULT_EDITORIAL.title),
    text: str(e.text, 1200, DEFAULT_EDITORIAL.text),
    steps: Array.isArray(e.steps) ? e.steps.filter((s): s is string => typeof s === 'string' && !!s.trim()).slice(0, 6).map(s => s.slice(0, 40)) : DEFAULT_EDITORIAL.steps,
    titleFont: font(e.titleFont),
    textFont: font(e.textFont),
    about: str(e.about, 300, DEFAULT_EDITORIAL.about),
    credit: str(e.credit, 80, DEFAULT_EDITORIAL.credit),
    tiles: DEFAULT_TILES.map((d, i) => {
      const t = (Array.isArray(e.tiles) ? e.tiles[i] : null) as Record<string, unknown> | null;
      const src = t && typeof t.src === 'string' && /^(https:\/\/|\/)/.test(t.src) ? t.src.slice(0, 500) : d.src;
      return {
        src,
        alt: t && typeof t.alt === 'string' ? t.alt.slice(0, 160) : src === d.src ? d.alt : '',
        focus: t && typeof t.focus === 'string' && /^\d{1,3}% \d{1,3}%$/.test(t.focus) ? t.focus : d.focus,
        kind: isVideo(src) || (t?.kind === 'video') ? 'video' : 'image',
      };
    }),
  };
}
