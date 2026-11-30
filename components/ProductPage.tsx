'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import ProductInfo, { type ProductViewSide } from './ProductInfo';
import ProductCard from './ProductCard';
import { useProducts } from '@/lib/useProducts';
import GarmentFlip from './GarmentFlip';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n/client';
import { track } from '@/lib/analytics/track';

export default function ProductPage({ id }: { id: string }) {
  const products = useProducts();
  const cart = useCart();
  const { t, name, category, href } = useI18n();
  const [view, setView] = useState<ProductViewSide>('front');
  const [color, setColor] = useState('');
  const product = products.find(p => p.id === id);

  useEffect(() => { setView('front'); setColor(''); track('product_view', { productId: id }); }, [id]);
  if (!product) return null;

  const shownColor = color || product.colors[0] || '';
  const more = products.filter(p => p.id !== id)
    .sort((a, b) => Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug)).slice(0, 4);

  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={href('/')}>{t.nav.home}</Link>
          {product.categorySlug && <><i>/</i><Link href={href(`/collections/${product.categorySlug}`)}>{category(product)}</Link></>}
          <i>/</i><span aria-current="page">{name(product)}</span>
        </nav>
        <article className="pdp">
          <GarmentFlip product={product} view={view} setView={setView} color={shownColor} className="pdp-visual" />
          <ProductInfo key={product.id} product={product} view={view} setView={setView} color={shownColor} setColor={setColor} onAdded={cart.open} heading="h1" />
        </article>
        {more.length > 0 && (
          <section className="collection">
            <header className="section-head"><h2>{t.collection.more}</h2></header>
            <div className="grid">{more.map(p => <ProductCard key={p.id} product={p} />)}</div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
