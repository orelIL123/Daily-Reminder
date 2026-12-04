import type { Product } from './products';

/*
 * Which pieces hang on each rail. Each rail shows at most RAIL_MAX pieces so the home page stays fast
 * however big the catalogue grows. "auto" = the first pieces in the catalogue order (admin → מוצרים);
 * "custom" = the pieces the owner ticked in admin → מסילות. Everything is always in the grid below.
 */
export const RAIL_MAX = 26;
/** Only shirts (all kinds), hoodies and pants hang on the rails. Hoodies, hats, shoes and the rest stay in the catalogue below. */
export const RAIL_CATEGORIES = ['tees', 'layered-tees', 'tzitzit', 'hoodies', 'sweatshirts', 'pants', 'jeans'];
export const onRail = (slug?: string | null) => !slug || RAIL_CATEGORIES.includes(slug);
export type RailKey = 'curved' | 'straight';
export type RailChoice = { mode: 'auto' | 'custom'; ids: string[] };
export type RailSettings = Record<RailKey, RailChoice>;

export const DEFAULT_RAILS: RailSettings = { curved: { mode: 'auto', ids: [] }, straight: { mode: 'auto', ids: [] } };

const choice = (v: unknown): RailChoice => {
  const c = (v ?? {}) as Partial<RailChoice>;
  const ids = Array.isArray(c.ids) ? c.ids.filter((x): x is string => typeof x === 'string').slice(0, RAIL_MAX) : [];
  return { mode: c.mode === 'custom' ? 'custom' : 'auto', ids };
};

export function readRails(v: unknown): RailSettings {
  const r = (v ?? {}) as Record<string, unknown>;
  return { curved: choice(r.curved), straight: choice(r.straight) };
}

/** Shuffle a list of ids. Same items, a new order; unchanged if there is only one. */
export function shuffleIds(ids: string[], rnd: () => number = Math.random): string[] {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The pieces for one rail, in order, never more than RAIL_MAX. */
export function railProducts(every: Product[], c: RailChoice): Product[] {
  const all = every.filter(p => onRail(p.categorySlug));
  if (c.mode === 'custom' && c.ids.length) {
    const byId = new Map(all.map(p => [p.id, p]));
    const picked = c.ids.map(id => byId.get(id)).filter((p): p is Product => !!p);
    if (picked.length) return picked.slice(0, RAIL_MAX);
  }
  return all.slice(0, RAIL_MAX);
}
