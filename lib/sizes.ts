/** Size options per kind of product. */
export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
export const SHOE_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'];
export const ONE_SIZE = 'ONE SIZE';
/** Categories sold without a size (hats, kippot, luggage): no size picker in the shop. */
export const NO_SIZE_CATEGORIES = ['hats', 'kippot', 'luggage'];
export const SHOE_CATEGORIES = ['shoes'];

export function sizeKind(slug?: string | null): 'none' | 'shoes' | 'clothing' {
  if (slug && NO_SIZE_CATEGORIES.includes(slug)) return 'none';
  if (slug && SHOE_CATEGORIES.includes(slug)) return 'shoes';
  return 'clothing';
}

/** A product with no size to choose: one-size categories, or a single "ONE SIZE" variant. */
export function hasNoSize(p: { categorySlug?: string | null; sizes: string[] }) {
  return sizeKind(p.categorySlug) === 'none' || (p.sizes.length === 1 && p.sizes[0] === ONE_SIZE);
}
