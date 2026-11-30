'use client';

/*
 * Automatic background removal for product photos on a plain, even background
 * (the usual AI "ghost mannequin on white" output, or a studio shot on a seamless sheet).
 *
 * Built so it never bites into the garment — a white tee on a white background must come out whole:
 *
 * 1. Read the background colour and its noise from the image border. If the border is not one even colour,
 *    give up (a real-world photo) and leave the image as it is.
 * 2. The tolerance adapts to that noise: a clean AI background gets a tight tolerance, so off-white fabric
 *    is not mistaken for background.
 * 3. Outlines stop the fill: any pixel on a visible edge (seams, the soft shadow around the garment) is a wall,
 *    so the fill cannot leak through a pale garment.
 * 4. Flood-fill inwards from the border through background-coloured pixels.
 * 5. Holes inside the garment (e.g. the gap under an arm) are cleared only when they are large, clean background —
 *    prints and letters on the garment are never cut out.
 * 6. Close small cracks and bites along the outline, so the edge is smooth and not torn.
 * 7. Soften a thin edge band and remove the background tint from it, so no white halo is left.
 *
 * Runs fully in the browser, no external service.
 */

const SOFT = 64;          // beyond this colour distance an edge pixel is fully opaque
const BORDER_OK = 0.72;   // share of border pixels that must match the background colour
const CLOSE_R = 2;        // px: cracks / bites narrower than about twice this are filled back in

type Result = { removed: true; data: ImageData } | { removed: false; reason: 'already-transparent' | 'busy-background' };

export function removeBackground(img: ImageData): Result {
  const { data, width: w, height: h } = img;
  const n = w * h;

  // ---- 1. background colour + noise from the border ring
  const ring: number[] = [];
  const step = Math.max(1, Math.floor((w + h) / 800));
  for (let x = 0; x < w; x += step) { ring.push(x, w + x, (h - 1) * w + x, (h - 2) * w + x); }
  for (let y = 0; y < h; y += step) { ring.push(y * w, y * w + 1, y * w + w - 1, y * w + w - 2); }
  let transparentEdge = 0;
  for (const i of ring) if (data[i * 4 + 3] < 200) transparentEdge++;
  if (transparentEdge > ring.length * 0.3) return { removed: false, reason: 'already-transparent' };

  const med = (k: number) => { const v = ring.map(i => data[i * 4 + k]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const br = med(0), bgc = med(1), bb = med(2);
  const dist = (i: number) => { const p = i * 4, r = data[p] - br, g = data[p + 1] - bgc, b = data[p + 2] - bb; return Math.sqrt(r * r + g * g + b * b); };

  // ---- 2. tolerance from how noisy / shaded the background really is
  const ringD = ring.map(dist).sort((a, b) => a - b);
  const p80 = ringD[Math.floor(ringD.length * 0.8)];
  const HARD = Math.max(7, Math.min(34, p80 * 1.6 + 5));
  let match = 0;
  for (const d of ringD) if (d < HARD) match++;
  if (match < ring.length * BORDER_OK) return { removed: false, reason: 'busy-background' };

  // ---- 3. edge map (largest colour step to a neighbour), the background's own noise is ignored
  const EDGE = Math.max(9, Math.min(26, p80 * 2.2 + 7));
  const wall = new Uint8Array(n);
  const step2 = (a: number, b: number) => {
    const p = a * 4, q = b * 4;
    const r = data[p] - data[q], g = data[p + 1] - data[q + 1], bl = data[p + 2] - data[q + 2];
    return Math.sqrt(r * r + g * g + bl * bl);
  };
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      // compare across the pixel (2px apart) so soft, anti-aliased outlines still count as edges
      const gx = step2(i - 1, i + 1), gy = step2(i - w, i + w);
      if (Math.max(gx, gy) > EDGE) wall[i] = 1;
    }
  }

  // ---- 4. flood fill from the border; walls and non-background colours stop it
  const bg = new Uint8Array(n);          // 1 = background
  const queue = new Int32Array(n);
  let head = 0, tail = 0;
  const seed = (i: number) => { if (!bg[i] && !wall[i] && dist(i) < HARD) { bg[i] = 1; queue[tail++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  while (head < tail) {
    const i = queue[head++], x = i % w;
    if (x > 0) seed(i - 1);
    if (x < w - 1) seed(i + 1);
    if (i >= w) seed(i - w);
    if (i < n - w) seed(i + w);
  }
  // wall pixels that sit in pure background (noise specks, JPEG ringing far from the garment) join the background
  for (let pass = 0; pass < 2; pass++) {
    for (let i = w; i < n - w; i++) {
      if (bg[i] || dist(i) >= HARD * 0.6) continue;
      const x = i % w;
      if (x === 0 || x === w - 1) continue;
      if (bg[i - 1] + bg[i + 1] + bg[i - w] + bg[i + w] >= 3) bg[i] = 1;
    }
  }

  let bgCount = 0;
  for (let i = 0; i < n; i++) bgCount += bg[i];
  if (bgCount > n * 0.97 || bgCount < n * 0.03) return { removed: false, reason: 'busy-background' };

  // ---- 5. enclosed pockets: only big, clean, flat background-coloured areas
  const TIGHT = Math.max(4, HARD * 0.5);
  const MIN_AREA = Math.max(1500, n * 0.012);
  const seen = new Uint8Array(n);
  const pocket = new Int32Array(n);
  for (let s = 0; s < n; s++) {
    if (bg[s] || seen[s] || wall[s] || dist(s) >= TIGHT) continue;
    let pt = 0; head = 0; pocket[pt++] = s; seen[s] = 1;
    let touchesWallOnly = true;
    while (head < pt) {
      const i = pocket[head++], x = i % w;
      const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < n - w ? i + w : -1];
      for (const j of nb) {
        if (j < 0 || seen[j]) continue;
        if (bg[j]) continue;
        if (!wall[j] && dist(j) < TIGHT) { seen[j] = 1; pocket[pt++] = j; }
        else if (!wall[j]) touchesWallOnly = false;   // runs straight into fabric: a print, not a gap
      }
    }
    // a real gap is bounded by the garment's outline (walls) all round; a print fades into fabric somewhere
    if (pt >= MIN_AREA && touchesWallOnly) for (let k = 0; k < pt; k++) bg[pocket[k]] = 1;
  }

  // ---- 6. smooth the outline: morphological closing of the garment mask (fills cracks and bites)
  const fg = new Uint8Array(n);
  for (let i = 0; i < n; i++) fg[i] = bg[i] ? 0 : 1;
  const closed = erode(dilate(fg, w, h, CLOSE_R), w, h, CLOSE_R);
  for (let i = 0; i < n; i++) if (closed[i] && bg[i]) bg[i] = 0;

  // ---- 7. write alpha, soften + de-tint a thin edge band
  const out = new ImageData(new Uint8ClampedArray(data), w, h);
  const o = out.data;
  for (let i = 0; i < n; i++) if (bg[i]) o[i * 4 + 3] = 0;

  const nearBg = (i: number) => {
    const x = i % w, y = (i / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && bg[yy * w + xx]) return true;
    }
    return false;
  };
  for (let i = 0; i < n; i++) {
    if (bg[i] || !nearBg(i)) continue;
    const d = dist(i);
    if (d >= SOFT) continue;
    // never fade an edge pixel below 55%: pale fabric keeps a solid outline
    const a = Math.max(0.55, Math.min(1, (d - HARD * 0.4) / (SOFT - HARD * 0.4)));
    const p = i * 4;
    o[p] = (data[p] - br * (1 - a)) / a;
    o[p + 1] = (data[p + 1] - bgc * (1 - a)) / a;
    o[p + 2] = (data[p + 2] - bb * (1 - a)) / a;
    o[p + 3] = Math.round(data[p + 3] * a);
  }
  return { removed: true, data: out };
}

/** Square dilation of a 0/1 mask (separable running max). */
function dilate(m: Uint8Array, w: number, h: number, r: number) {
  const tmp = new Uint8Array(m.length), out = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r) && !v; k++) v = m[row + k];
      tmp[row + x] = v;
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let v = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r) && !v; k++) v = tmp[k * w + x];
      out[y * w + x] = v;
    }
  }
  return out;
}

/** Square erosion of a 0/1 mask. */
function erode(m: Uint8Array, w: number, h: number, r: number) {
  const inv = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) inv[i] = m[i] ? 0 : 1;
  const d = dilate(inv, w, h, r);
  for (let i = 0; i < d.length; i++) d[i] = d[i] ? 0 : 1;
  return d;
}
