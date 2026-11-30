'use client';
import { CartProvider } from '@/lib/cart';
import { CatalogContext, CategoriesContext, EditorialContext } from '@/lib/useProducts';
import { DEFAULT_EDITORIAL, type Editorial } from '@/lib/editorial';
import { I18nProvider } from '@/lib/i18n/client';
import type { Locale } from '@/lib/i18n/config';
import type { Product } from '@/lib/products';
import type { Category } from '@/lib/catalog';
import CartDrawer from './CartDrawer';
import AppPrompt from './AppPrompt';
import Tracker from './Tracker';
import CookieConsent from './legal/CookieConsent';
import AccessibilityRoot from './legal/Accessibility';
import { FilterProvider } from '@/lib/filter';

export default function Providers({ products, categories, editorial = DEFAULT_EDITORIAL, lang, children }: { products: Product[]; categories: Category[]; editorial?: Editorial; lang: Locale; children: React.ReactNode }) {
  return (
    <I18nProvider lang={lang}>
      <CatalogContext.Provider value={products}>
        <CategoriesContext.Provider value={categories}>
          <EditorialContext.Provider value={editorial}>
            <AccessibilityRoot lang="en"><FilterProvider><CartProvider>{children}<CartDrawer /><AppPrompt /><Tracker /><CookieConsent lang="en" /></CartProvider></FilterProvider></AccessibilityRoot>
          </EditorialContext.Provider>
        </CategoriesContext.Provider>
      </CatalogContext.Provider>
    </I18nProvider>
  );
}
