/*
 * Smaller copies of the product photos for places that show them small (the rails, the grid).
 * The originals are ~1100px wide; a hanging piece is ~260px, so a 640px copy is sharp on retina and
 * a fraction of the weight to download and decode. Served and cached by Next.js image optimisation.
 * The product view still uses the full-size photo.
 */
export type ImgWidth = 384 | 640 | 828;

export function sized(src: string | undefined, w: ImgWidth = 640): string {
  if (!src) return '';
  const local = src.startsWith('/') && !src.startsWith('//');
  const supabase = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(src);
  if (!local && !supabase) return src;
  if (/\.svg($|\?)/i.test(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}
