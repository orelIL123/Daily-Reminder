'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '@/lib/i18n/client';
import { useEditorial } from '@/lib/useProducts';
import { fontFor, type EditorialTile } from '@/lib/editorial';

/*
 * "Behind the collection" — the mood board and packaging shots, laid out like pages pinned to a studio wall.
 * Text and pictures (or a video) are edited in the admin → קולקציה.
 */
export default function Editorial() {
  const copy = useEditorial();
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [main, second, ...details] = copy.tiles;
  const tf = fontFor(copy.titleFont), bf = fontFor(copy.textFont);
  const titleStyle = tf ? { fontFamily: tf.stack, fontStyle: tf.italic ? 'italic' : 'normal' } : undefined;
  const textStyle = bf ? { fontFamily: bf.stack } : undefined;

  const rise = (i: number) => (reduce ? {} : {
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  });

  return (
    <section id="editorial" className="editorial" aria-label={t.editorial.label}>
      <div className="editorial-copy">
        {copy.eyebrow && <p className="editorial-eyebrow" style={textStyle}>{copy.eyebrow}</p>}
        {copy.title && <h2 style={titleStyle}>{copy.title}</h2>}
        {copy.text && <p className="editorial-text" style={textStyle}>{copy.text}</p>}
        {copy.steps.length > 0 && <ol className="editorial-steps" style={textStyle}>{copy.steps.map((s, i) => <li key={`${i}-${s}`}>{s}</li>)}</ol>}
      </div>

      <div className="editorial-board">
        {main && (
          <motion.figure className="ed-tile ed-main" {...rise(0)}>
            <Media t={main} />
          </motion.figure>
        )}
        {second && (
          <motion.figure className="ed-tile ed-second" {...rise(1)}>
            <Media t={second} />
          </motion.figure>
        )}
        <div className="ed-details">
          {details.map((d, i) => (
            <motion.figure key={`${i}-${d.src}`} className="ed-tile ed-detail" {...rise(i + 2)}>
              <Media t={d} />
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Media({ t }: { t: EditorialTile }) {
  if (t.kind === 'video') {
    return <video src={t.src} autoPlay muted loop playsInline preload="metadata" aria-label={t.alt || undefined} style={{ objectPosition: t.focus }} />;
  }
  return <img src={t.src} alt={t.alt} loading="lazy" style={{ objectPosition: t.focus }} />;
}
