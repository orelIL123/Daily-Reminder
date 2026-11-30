import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { notifyAdmins } from '@/lib/push/server';

/*
 * A shopper reserves a "coming soon" piece: name, phone, size, colour.
 * Saved with the server key (the table is closed to the public) and pushed to the admin's devices.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const fail = (code: string, status: number) => NextResponse.json({ code }, { status });

// light per-address limit against floods (held in memory only)
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + 10 * 60_000 }); return false; }
  return ++h.n > 8;
}

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (origin) { try { if (new URL(origin).host !== host) return fail('forbidden', 403); } catch { return fail('forbidden', 403); } }
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return fail('too_many', 429);

  const db = supabaseAdmin();
  if (!db) return fail('not_configured', 503);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return fail('generic', 400); }
  const productId = text(b.productId, 36);
  const name = text(b.name, 80);
  const phone = text(b.phone, 20);
  const size = text(b.size, 12);
  const color = text(b.color, 40);
  if (!UUID.test(productId)) return fail('unavailable', 404);
  if (!name || phone.replace(/\D/g, '').length < 9 || !/^[+\d\s()-]+$/.test(phone)) return fail('invalid', 400);

  const { data: product } = await db.from('products')
    .select('id, name_he, name_en, preorder, status, variants:product_variants(size, color, is_active)')
    .eq('id', productId).maybeSingle();
  if (!product || product.status !== 'active' || !product.preorder) return fail('unavailable', 404);
  const live = (product.variants ?? []).filter((v: { is_active: boolean }) => v.is_active) as { size: string; color: string }[];
  if (size && !live.some(v => v.size === size)) return fail('invalid', 400);
  if (color && !live.some(v => v.color === color)) return fail('invalid', 400);

  const { error } = await db.from('preorders').insert({
    product_id: product.id, product_name: product.name_en || product.name_he, name, phone, size, color,
  });
  if (error) {
    console.error('[preorder] insert failed:', error.message);
    return fail('generic', 500);
  }

  await notifyAdmins(db, {
    title: `⏳ הזמנה מוקדמת — ${product.name_he || product.name_en}`,
    body: `${name} · ${phone}${size ? ` · ${size}` : ''}${color ? ` · ${color}` : ''}`,
    url: '/admin#preorders',
    tag: `preorder-${Date.now()}`,
  });
  return NextResponse.json({ ok: true });
}
