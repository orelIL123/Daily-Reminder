import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LEGAL, LEGAL_ORDER, type LegalBlock, type LegalRun } from '@/lib/legal';
import AccessibilityForm from '@/components/legal/AccessibilityForm';
import CookieSettingsLink from '@/components/legal/CookieSettingsLink';
import { storeConfig } from '@/store.config';


function isLink(part: LegalRun): part is { href: string; label: string } {
  return typeof part === 'object' && 'href' in part;
}

function RichText({ value }: { value: LegalBlock }) {
  if (typeof value === 'string') return value;
  return value.map((part, i) => isLink(part)
    ? <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">{part.label}</a>
    : <span key={i}>{part}</span>);
}

export function generateStaticParams() {
  return Object.keys(LEGAL).map(page => ({ page }));
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  return { title: `${LEGAL[page]?.title ?? ''} — ${storeConfig.brand.name}`, alternates: { canonical: `/legal/${page}` } };
}

export default async function LegalPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const doc = LEGAL[page];
  if (!doc) notFound();
  return (
    <div className="legal">
      <header className="legal-head">
        <Link href="/" className="brand" dir="ltr">{storeConfig.brand.name}<span>.</span></Link>
        <Link href="/" className="legal-back" dir="ltr">Back to the store →</Link>
      </header>
      <main id="main"><article>
        <h1>{doc.title}</h1>
        <p className="legal-updated">עודכן: {doc.updated}</p>
        {doc.intro && <p className="legal-intro">{doc.intro}</p>}
        {doc.sections.map((s, i) => (
          <section key={i}>
            {s.h && <h2>{s.h}</h2>}
            {s.p?.map((p, j) => <p key={j}><RichText value={p} /></p>)}
            {s.list && <ul>{s.list.map((li, j) => <li key={j}>{li}</li>)}</ul>}
          </section>
        ))}
        {page === 'cookies' && <CookieSettingsLink />}
        {doc.form === 'accessibility' && <AccessibilityForm lang="he" />}
      </article></main>
      <nav className="legal-nav" aria-label="עמודי מידע">
        {LEGAL_ORDER.map(k => <Link key={k} href={`/legal/${k}`} aria-current={k === page ? 'page' : undefined}>{LEGAL[k].title}</Link>)}
      </nav>
    </div>
  );
}
