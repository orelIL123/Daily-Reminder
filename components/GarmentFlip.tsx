'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { Product } from '@/lib/products';
import { imagesFor, swatchFor } from '@/lib/colors';
import { useI18n } from '@/lib/i18n/client';
import { isSoldOut } from '@/lib/useProducts';
import type { ProductViewSide } from './ProductInfo';

/*
 * The big picture in the product view: tap it to turn the piece around (front ⇄ back), like turning a hanger.
 * Choosing a colour dyes the piece in with a soft wash of that colour.
 */
export default function GarmentFlip({ product, view, setView, color, hideFront, visualRef, className = '' }: {
  product: Product; view: ProductViewSide; setView: (v: ProductViewSide) => void; color: string;
  /** hide the front while the flying copy is still on its way in */
  hideFront?: boolean;
  visualRef?: React.Ref<HTMLDivElement>;
  className?: string;
}) {
  const { t, name } = useI18n();
  const { front, back, mirrored } = imagesFor(product, color);
  const hex = swatchFor(product, color);
  const turned = view === 'back';

  return (
    <div ref={visualRef} className={`focus-visual is-flippable ${isSoldOut(product) ? 'is-soldout' : ''} ${className}`}
      role="button" tabIndex={0} aria-pressed={turned}
      aria-label={turned ? t.product.tapToFront : t.product.tapToTurn}
      onClick={() => setView(turned ? 'front' : 'back')}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setView(turned ? 'front' : 'back'); } }}>
      {isSoldOut(product) && <span className="soldout-tag">{t.product.soldOut}</span>}
      {product.preorder && <span className="soon-tag">{t.product.comingSoon}</span>}

      {/* colour wash when the colour changes */}
      <AnimatePresence>
        <motion.span key={`wash-${color}`} className="dye-wash" aria-hidden="true" style={{ background: hex }}
          initial={{ scale: 0.2, opacity: 0.5 }} animate={{ scale: 1.6, opacity: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </AnimatePresence>

      <motion.div className="flip" initial={false} animate={{ rotateY: turned ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 15, mass: 0.9 }}>
        <div className="flip-face">
          <AnimatePresence initial={false}>
            <motion.img key={front} className="focus-img" src={front} alt={t.product.frontAlt(name(product))} draggable={false}
              style={{ visibility: hideFront ? 'hidden' : 'visible' }}
              initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />
          </AnimatePresence>
        </div>
        <div className="flip-face is-back">
          <AnimatePresence initial={false}>
            <motion.img key={back} className="focus-img" src={back} alt={t.product.backAlt(name(product))} draggable={false}
              style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} />
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.span className="flip-hint" aria-hidden="true" style={{ x: '-50%' }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
        <RotateCcw size={12} strokeWidth={1.8} /> {turned ? t.product.tapToFront : t.product.tapToTurn}
      </motion.span>
    </div>
  );
}
