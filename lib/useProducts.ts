'use client';
import { createContext, useContext } from 'react';
import { initialProducts, type Product } from './products';
import type { Category } from './catalog';
import { DEFAULT_EDITORIAL, type Editorial } from './editorial';
import { DEFAULT_RAILS, railProducts, type RailKey, type RailSettings } from './rails';
import { useMemo } from 'react';

/** The catalogue loaded on the server (Supabase) and handed to every client component. */
export const CatalogContext = createContext<Product[]>(initialProducts);

/** Categories for the menu, the category strip and the collection filter. */
export const CategoriesContext = createContext<Category[]>([]);
export function useCategories(): Category[] {
  return useContext(CategoriesContext);
}

export function useProducts(): Product[] {
  return useContext(CatalogContext);
}

/** True when every variant of an active product is at zero — shown greyed with a "sold out" label. */
export function isSoldOut(p: Product): boolean {
  if (p.preorder) return false;
  return !!p.variants && p.variants.length > 0 && p.variants.every(v => v.stock <= 0);
}

/** Stock for one size/color; null when the product has no stock data (demo fallback). */
export function stockFor(p: Product, size: string, color: string): number | null {
  if (!p.variants || p.preorder) return null;
  return p.variants.find(v => v.size === size && v.color === color)?.stock ?? 0;
}

/** The "Collection" section text, as edited in the admin. */
export const EditorialContext = createContext<Editorial>(DEFAULT_EDITORIAL);
export function useEditorial(): Editorial {
  return useContext(EditorialContext);
}

/** Which pieces hang on each rail (admin → מסילות). */
export const RailsContext = createContext<RailSettings>(DEFAULT_RAILS);
export function useRailProducts(rail: RailKey): Product[] {
  const all = useProducts();
  const settings = useContext(RailsContext);
  return useMemo(() => railProducts(all, settings[rail]), [all, settings, rail]);
}
