import type { Product } from './products';

/** Swatch colours for common colour names. The admin can override any of them per product. */
export const NAMED_COLORS: Record<string, string> = {
  white: '#f7f6f2', 'off white': '#efebe2', ivory: '#f3eedf', cream: '#ece3cf', ecru: '#e6dcc6', beige: '#d9c8aa', sand: '#d2bf9c',
  stone: '#bdb4a5', taupe: '#9e8f7e', khaki: '#a99a6e', camel: '#b58a57', brown: '#6e4b33', chocolate: '#4a3022', coffee: '#5b3f2e', mocha: '#7a5a46',
  black: '#151515', charcoal: '#3a3a3c', 'washed black': '#2e2d2c', graphite: '#4a4a4d', gray: '#8e8e91', grey: '#8e8e91', ash: '#b5b4b1', slate: '#5d6670', silver: '#c4c6c9',
  navy: '#1f2a44', blue: '#3f66b0', 'sky blue': '#9cc3e4', 'baby blue': '#b9d4ee', denim: '#4f6d8f', indigo: '#33406b', teal: '#2f6f73',
  green: '#3f7a4f', forest: '#2f4a36', olive: '#6b6a3e', sage: '#9fae93', mint: '#bfe3cf', army: '#5b5e3c',
  red: '#b0302f', burgundy: '#6b1f2a', wine: '#5e1d2a', cherry: '#8e1f2b', pink: '#e7b3bd', 'light pink': '#f2d3d8', rose: '#d88c98', lilac: '#c7b4dc', lavender: '#bfb0dd', purple: '#6e4c8f',
  yellow: '#ecd06a', butter: '#f1e2a0', mustard: '#c99a2e', orange: '#df7a35', peach: '#f0c2a2', coral: '#e98a74',
};

const clean = (s: string) => s.trim().toLowerCase();

/** The swatch colour for a colour name: the admin's choice, else a known name, else a neutral grey. */
export function swatchFor(p: Pick<Product, 'colorHex'> | null | undefined, name: string): string {
  const own = p?.colorHex?.[name];
  if (own && /^#[0-9a-f]{6}$/i.test(own)) return own;
  return NAMED_COLORS[clean(name)] ?? NAMED_COLORS[clean(name).split(' ').pop() ?? ''] ?? '#bdbcc0';
}

/** Light swatches get a darker ring so they do not disappear on white. */
export function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 205;
}

/** Front / back photos to show for the chosen colour (falls back to the main photos). */
export function imagesFor(p: Product, color?: string) {
  const own = color ? p.colorImages?.[color] : undefined;
  const front = own?.front || p.frontImage;
  const backOwn = own?.back || own?.side;
  const back = backOwn || (own?.front ? own.front : p.backImage || p.sideImage || p.frontImage);
  const mirrored = backOwn ? false : own?.front ? true : !p.backImage && !p.sideImage;
  return { front, back, mirrored };
}
