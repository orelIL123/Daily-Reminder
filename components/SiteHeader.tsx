'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, Menu, ShoppingBag, X } from 'lucide-react';
import NotifyBell from './NotifyBell';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n/client';
import { useCategories, useEditorial } from '@/lib/useProducts';
import { useFilter } from '@/lib/filter';
import { storeConfig } from '@/store.config';
import CategoryIcon from './CategoryIcon';

export default function SiteHeader() {
  const cart = useCart();
  const { t, href } = useI18n();
  const categories = useCategories();
  const editorial = useEditorial();
  const { showCategory } = useFilter();
  const [menu, setMenu] = useState(false);
  // phones: the menu button sits on the right, so the panel slides in from the right
  const [fromRight, setFromRight] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const on = () => setFromRight(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  const pick = (slug: string | null) => { setMenu(false); showCategory(slug); };

  return (
    <>
      <header className="site-header">
        <div className="header-start">
          <button className="menu-btn" aria-label={t.nav.menu} aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={20} strokeWidth={1.5} /></button>
          <nav className="nav-links" aria-label={t.nav.main}>
            <Link href={href('/') + '#rail'}>{t.nav.newIn}</Link>
            <button onClick={() => pick(null)}>{t.nav.shopAll}</button>
            <Link href={href('/') + '#editorial'}>{editorial.eyebrow || storeConfig.editorial.eyebrow}</Link>
          </nav>
        </div>
        <Link href={href('/')} className="brand" aria-label={t.nav.home}>{storeConfig.brand.name}{storeConfig.brand.accentDot && <span>.</span>}</Link>
        <div className="header-actions">
          <NotifyBell />
          <button aria-label={t.nav.bag(cart.count)} className="bag-btn" onClick={cart.open}>
            <ShoppingBag size={18} strokeWidth={1.5} />
            {cart.count > 0 && <span className="bag-count">{cart.count}</span>}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="menu-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside className="menu-panel" role="dialog" aria-label={t.nav.menu} onClick={e => e.stopPropagation()}
              initial={{ x: fromRight ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: fromRight ? '100%' : '-100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}>
              <header>
                <span className="brand">{storeConfig.brand.name}<span>.</span></span>
                <button aria-label={t.nav.closeMenu} onClick={() => setMenu(false)}><X size={20} /></button>
              </header>
              <nav>
                <button className="menu-all" onClick={() => pick(null)}>{t.nav.shopAll}</button>
                {categories.map(c => (
                  <button key={c.slug} onClick={() => pick(c.slug)}><CategoryIcon slug={c.slug} icon={c.icon} size={24} /> {c.name}</button>
                ))}
              </nav>
              <footer>
                <Link href={href('/') + '#editorial'} onClick={() => setMenu(false)}>{[editorial.eyebrow, editorial.title].filter(Boolean).join(' — ')}</Link>
                <a href={`mailto:${storeConfig.contact.email}`}>{storeConfig.contact.email}</a>
                <a href={`tel:${storeConfig.contact.phoneIntl}`}>{storeConfig.contact.phone}</a>
                <a className="menu-social" href={storeConfig.contact.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={16} strokeWidth={1.6} /> {storeConfig.contact.instagramHandle}</a>
              </footer>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
