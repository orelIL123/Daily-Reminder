'use client';
import { useState } from 'react';

/** Where the hanger ends on the 1122 × 1418 rail photos (hook + neck), as a share of the height. */
export const HANGER_CUT = 0.098;

/**
 * A rail photo shown without its hanger: the hook is clipped off and the piece is moved to the middle of the frame.
 * For pieces that don't hang on the rails (hats, kippot, shoes…).
 */
export default function BareImg({ src, className = '', alt = '', ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [shift, setShift] = useState(0);
  function measure(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    try {
      const W = 56, H = Math.round((56 * img.naturalHeight) / Math.max(1, img.naturalWidth));
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return;
      g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data;
      const from = Math.ceil(H * HANGER_CUT);
      let top = -1, bottom = -1;
      for (let y = from; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (top < 0) top = y; bottom = y; break; }
      if (top < 0) return;
      setShift(0.5 - (top + bottom + 1) / 2 / H);
    } catch { /* photo from another origin: leave it where it is */ }
  }
  return (
    <img {...rest} src={src} alt={alt} crossOrigin="anonymous" onLoad={measure}
      className={`is-bare ${className}`} style={{ ...rest.style, ['--bare-shift' as string]: `${(shift * 100).toFixed(2)}%` }} />
  );
}
