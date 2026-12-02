'use client';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import { isSoldOut } from '@/lib/useProducts';
import { useI18n } from '@/lib/i18n/client';
import { productPath } from '@/lib/seo';
import { sized } from '@/lib/img';
import { onRail } from '@/lib/rails';
import BareImg from './BareImg';

/**
 * A product in a grid. A real link to the product page (so it can be indexed and shared);
 * with `onOpen`, a plain click opens the quick view instead.
 */
export default function ProductCard({ product: p, onOpen }: { product: Product; onOpen?: (p: Product) => void }) {
  const { t, name, price, href } = useI18n();
  const soldOut = isSoldOut(p);
  // only what hangs on the rails is shown on a hanger
  const Img = onRail(p.categorySlug) ? 'img' : BareImg;
  return (
    <Link href={href(productPath(p))} prefetch={false} className={`card ${soldOut ? 'is-soldout' : ''}`}
      onClick={e => {
        if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); onOpen(p);
      }}>
      <div className="card-img">
        {soldOut && <span className="soldout-tag">{t.product.soldOut}</span>}
        <Img className="card-img-main" src={sized(p.frontImage)} alt={name(p)} loading="lazy" decoding="async" />
        {(p.backImage || p.sideImage) && <Img className="card-img-alt" src={sized(p.backImage || p.sideImage)} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="card-meta">
        <strong>{name(p)}</strong>
        <span>{soldOut ? <s>{price(p.price)}</s> : price(p.price)}</span>
      </div>
      <small>{p.preorder && <span className="soon-text">{t.product.comingSoon}</span>}{t.collection.colors(p.colors.length)}</small>
    </Link>
  );
}
