import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { notifyAdmins } from '@/lib/push/server';

/* Accessibility problem reports from the form on /legal/accessibility. Saved with the server key and pushed to the admin. */
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const fail = (code: string, status: number) => NextResponse.json({ code }, { status });

const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + 10 * 60_000 }); return false; }
  return ++h.n > 5;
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
  const row = { name: text(b.name, 80), contact: text(b.contact, 120), page: text(b.page, 200), issue: text(b.issue, 2000), assistive_tech: text(b.tech, 120) };
  if (!row.name || row.contact.length < 5 || row.issue.length < 5) return fail('invalid', 400);

  const { error } = await db.from('accessibility_reports').insert(row);
  if (error) { console.error('[accessibility] insert failed:', error.message); return fail('generic', 500); }
  await notifyAdmins(db, { title: '♿ פנייה חדשה בנושא נגישות', body: `${row.name} · ${row.issue.slice(0, 80)}`, url: '/admin#accessibility', tag: `a11y-${Date.now()}` });
  return NextResponse.json({ ok: true });
}
