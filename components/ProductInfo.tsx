'use client';

import { useEffect, useState } from 'react';
import { hasNoSize, ONE_SIZE } from '@/lib/sizes';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useI18n } from '@/lib/i18n/client';
import { useCart } from '@/lib/cart';
import { storeConfig } from '@/store.config';
import { isSoldOut, stockFor } from '@/lib/useProducts';
import { isLight, swatchFor } from '@/lib/colors';

export type ProductViewSide = 'front' | 'back';

/**
 * Name and price, then every choice (front/back, size, colour) and the button, then "About this piece".
 * Used by the quick view and the product page. Give it `key={product.id}` so the choices reset between products.
 * The parent owns the colour, so the photo can follow it.
 */
export default function ProductInfo({ product, view, setView, color, setColor, onAdded, heading: Heading = 'h2' }: {
  product: Product; view: ProductViewSide; setView: (v: ProductViewSide) => void;
  color: string; setColor: (c: string) => void;
  onAdded: () => void; heading?: 'h1' | 'h2';
}) {
  const cart = useCart();
  const { t, tr, name, price, description, category, color: colorName } = useI18n();
  const noSize = hasNoSize(product);
  const [size, setSize] = useState(noSize ? product.sizes[0] ?? ONE_SIZE : '');
  const [added, setAdded] = useState(false);
  useEffect(() => { setSize(hasNoSize(product) ? product.sizes[0] ?? ONE_SIZE : ''); }, [product]);
  const pre = !!product.preorder;
  const out = isSoldOut(product);

  function addToBag() {
    if (!size) return;
    cart.add({ productId: product.id, size, color, qty: 1 });
    setAdded(true);
    window.setTimeout(() => { setAdded(false); onAdded(); }, 650);
  }

  function pickColor(c: string) {
    if (c === color) return;
    setColor(c);
    // keep the size if it is still in stock in the new colour
    if (size && !noSize && stockFor(product, size, c) === 0) setSize('');
  }

  const colors = product.colors.filter(Boolean);
  const preorderLink = `https://wa.me/${storeConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    `Hi Daily Reminder, I'd like to pre-order: ${name(product)}${size && !noSize ? `, size ${size}` : ''}${color ? `, colour ${color}` : ''}.`)}`;

  return (
    <div className="focus-info">
      {category(product) && <p className="focus-cat">{category(product)}</p>}
      {pre && <p className="soon-line"><i aria-hidden="true" />{t.product.comingSoon}</p>}
      <Heading className="focus-title">{name(product)}</Heading>
      <p className="focus-price">
        {product.compareAtPrice && product.compareAtPrice > product.price && <s>{price(product.compareAtPrice)}</s>}
        {price(product.price)}
      </p>

      <div className="focus-choices">
        <div className="seg" role="tablist" aria-label={t.product.view}>
          <motion.span className="seg-pill" layout transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            style={{ insetInlineStart: view === 'front' ? 3 : '50%' }} />
          <button role="tab" aria-selected={view === 'front'} className={view === 'front' ? 'is-on' : ''} onClick={() => setView('front')}>{t.product.front}</button>
          <button role="tab" aria-selected={view === 'back'} className={view === 'back' ? 'is-on' : ''} onClick={() => setView('back')}>{t.product.back}</button>
        </div>

        {!noSize && <div className="pick-row">
          <span className="pick-label">{t.product.size}{size && <b>{size}</b>}</span>
          <div className="size-pills" role="radiogroup" aria-label={t.product.size}>
            {product.sizes.map(s => {
              const soldOut = stockFor(product, s, color) === 0;
              return (
                <button key={s} role="radio" aria-checked={s === size} disabled={soldOut}
                  aria-label={soldOut ? t.product.soldOutSize(s) : s}
                  className={`${s === size ? 'is-on' : ''} ${soldOut ? 'is-out' : ''}`} onClick={() => setSize(s)}>{s}</button>
              );
            })}
          </div>
        </div>}

        {colors.length > 0 && (
          <div className="pick-row">
            <span className="pick-label">
              {t.product.color}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.b key={color} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                  {colorName(color)}
                </motion.b>
              </AnimatePresence>
            </span>
            <div className="swatches" role="radiogroup" aria-label={t.product.color}>
              {colors.map(c => {
                const hex = swatchFor(product, c);
                const on = c === color;
                return (
                  <motion.button key={c} type="button" role="radio" aria-checked={on} aria-label={colorName(c)} title={colorName(c)}
                    className={`swatch ${on ? 'is-on' : ''} ${isLight(hex) ? 'is-light' : ''}`}
                    whileTap={{ scale: 0.82 }} whileHover={{ scale: 1.08 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    onClick={() => pickColor(c)}>
                    {on && <motion.span className="swatch-ring" layoutId={`ring-${product.id}`} transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
                    <span className="swatch-dot" style={{ background: hex }} />
                    {on && (
                      <motion.span key={`pulse-${c}`} className="swatch-pulse" style={{ background: hex }}
                        initial={{ scale: 0.6, opacity: 0.55 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {size && !pre && (() => { const left = stockFor(product, size, color); return left !== null && left > 0 && left <= 3
        ? <p className="focus-low">{t.product.onlyLeft(left, size)}</p> : null; })()}

      {pre ? (
        <a className="focus-cta is-ready is-preorder" href={preorderLink} target="_blank" rel="noopener noreferrer">{t.product.reserve}</a>
      ) : (
        <button className={`focus-cta ${size ? 'is-ready' : ''} ${added ? 'is-added' : ''} ${out ? 'is-soldout' : ''}`} disabled={!size || added || out} onClick={addToBag}>
          {out ? t.product.soldOut : added ? <><Check size={16} /> {t.product.added}</> : size ? t.product.addToBag(price(product.price)) : t.product.selectSize}
        </button>
      )}
      <p className="focus-note">{pre ? t.product.preorderNote : storeConfig.commerce.perks.map(tr).join(' · ')}</p>

      {description(product) && (
        <div className="focus-desc">
          <span>{t.product.description}</span>
          <p>{description(product)}</p>
        </div>
      )}
    </div>
  );
}
