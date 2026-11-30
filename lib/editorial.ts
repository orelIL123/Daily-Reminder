import { storeConfig } from '@/store.config';
import { BODY_FONTS, DISPLAY_FONTS } from './theme';

/*
 * The "behind the collection" section under the straight rail. The owner edits it in the admin → עיצוב;
 * saved in store_settings ("editorial"). The photos stay in store.config.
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
};

export const DEFAULT_EDITORIAL: Editorial = {
  eyebrow: storeConfig.editorial.eyebrow,
  title: storeConfig.editorial.title,
  text: storeConfig.editorial.text,
  steps: storeConfig.editorial.steps,
  titleFont: '',
  textFont: '',
  about: storeConfig.brand.footerNote.en,
  credit: 'Design by NK',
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
  };
}
