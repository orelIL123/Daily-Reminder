import 'server-only';
import { initialProducts, type Product } from './products';
import { supabasePublic } from './supabase/public';

type Row = {
  id: string; slug: string; name_he: string; name_en: string; description_he: string; description_en: string;
  price: number; compare_at_price: number | null; sort_order: number; preorder: boolean; color_hex: Record<string, string> | null; seo_title: string; seo_description: string; updated_at: string;
  category: { slug: string; name_he: string; name_en: string } | null;
  images: { view: 'front' | 'side' | 'back' | 'detail'; url: string; sort_order: number; color: string | null }[];
  variants: { id: string; size: string; color: string; stock: number; price_override: number | null; sort_order: number; is_active: boolean }[];
};

export type Category = { slug: string; name: string; nameHe: string; icon?: string };

const FALLBACK_CATEGORIES: Category[] = [
  { slug: 'tees', name: 'Oversized T-Shirts', nameHe: 'טישרט אוברסייז', icon: 'tee' },
  { slug: 'layered-tees', name: 'Layered Tees', nameHe: 'חולצות שני שרוולים', icon: 'layered' },
  { slug: 'hoodies', name: 'Hoodies', nameHe: 'קפוצ׳ונים', icon: 'hoodie' },
  { slug: 'pants', name: 'Pants', nameHe: 'מכנסיים', icon: 'pants' },
  { slug: 'jeans', name: 'Jeans', nameHe: 'ג׳ינסים', icon: 'jeans' },
  { slug: 'hats', name: 'Hats', nameHe: 'כובעים', icon: 'cap' },
  { slug: 'kippot', name: 'Kippot', nameHe: 'כיפות', icon: 'kippah' },
  { slug: 'shoes', name: 'Shoes', nameHe: 'נעליים', icon: 'sneaker' },
  { slug: 'underwear', name: 'Underwear', nameHe: 'תחתונים', icon: 'underwear' },
  { slug: 'luggage', name: 'Luggage', nameHe: 'מזוודות', icon: 'luggage' },
];

/** Categories shown in the menu and the category strip. */
export async function getCategories(): Promise<Category[]> {
  const db = supabasePublic();
  if (!db) return FALLBACK_CATEGORIES;
  const { data, error } = await db.from('categories').select('slug, name_en, name_he, icon').eq('is_active', true).eq('show_in_nav', true).order('sort_order');
  if (error || !data) return FALLBACK_CATEGORIES;
  return data.map(c => ({ slug: c.slug, name: c.name_en, nameHe: c.name_he, icon: c.icon || undefined }));
}

/** Active catalogue from Supabase. Falls back to the bundled demo products if the database is unreachable. */
export async function getCatalog(): Promise<{ products: Product[]; source: 'supabase' | 'fallback' }> {
  const db = supabasePublic();
  if (!db) return { products: initialProducts, source: 'fallback' };

  const { data, error } = await db
    .from('products')
    .select(`id, slug, name_he, name_en, description_he, description_en, price, compare_at_price, sort_order, preorder, color_hex, seo_title, seo_description, updated_at,
             category:categories(slug, name_he, name_en),
             images:product_images(view, url, sort_order, color),
             variants:product_variants(id, size, color, stock, price_override, sort_order, is_active)`)
    .eq('status', 'active')
    .order('sort_order');

  if (error || !data) {
    console.error('[catalog] Supabase error, using fallback products:', error?.message);
    return { products: initialProducts, source: 'fallback' };
  }

  const products = (data as unknown as Row[]).map(r => {
    const img = (v: string) => r.images.find(i => i.view === v && !i.color)?.url;
    const colorImages: NonNullable<Product['colorImages']> = {};
    for (const i of r.images) {
      if (!i.color || i.view === 'detail') continue;
      (colorImages[i.color] ??= {})[i.view] = i.url;
    }
    const variants = r.variants.filter(v => v.is_active).sort((a, b) => a.sort_order - b.sort_order);
    const uniq = (xs: string[]) => Array.from(new Set(xs));
    return {
      id: r.id,
      slug: r.slug,
      name: r.name_he,
      nameEn: r.name_en,
      category: r.category?.name_en ?? '',
      categoryHe: r.category?.name_he,
      categorySlug: r.category?.slug,
      price: Number(r.price),
      compareAtPrice: r.compare_at_price == null ? undefined : Number(r.compare_at_price),
      frontImage: img('front') ?? '',
      sideImage: img('side'),
      backImage: img('back'),
      description: r.description_he,
      descriptionEn: r.description_en,
      seoTitle: r.seo_title || undefined,
      seoDescription: r.seo_description || undefined,
      updatedAt: r.updated_at,
      colors: uniq(variants.map(v => v.color)),
      sizes: uniq(variants.map(v => v.size)),
      variants: variants.map(v => ({ id: v.id, size: v.size, color: v.color, stock: v.stock })),
      preorder: !!r.preorder,
      colorHex: r.color_hex ?? {},
      colorImages,
    } satisfies Product;
  }).filter(p => p.frontImage);

  return { products, source: 'supabase' };
}
