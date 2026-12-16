import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export default function LegalLayout({
  title,
  updated,
  intro,
  sections,
  other,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  other: { label: string; href: string };
}) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 selection:bg-amber-500/30">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          MetaWork Legal
        </div>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-zinc-500">Last updated: {updated}</p>
        <p className="mt-6 text-lg leading-8 text-zinc-300">{intro}</p>

        <nav aria-label="On this page" className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <p className="mb-3 text-sm font-semibold">On this page</p>
          <ol className="grid gap-1 text-sm text-zinc-400 sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.title}>
                <a href={`#s${i + 1}`} className="hover:text-amber-400">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12">
          {sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="scroll-mt-8">
              <h2 className="text-2xl font-semibold tracking-tight">
                {i + 1}. {s.title}
              </h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-3 leading-7 text-zinc-400">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 space-y-2 text-zinc-400">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex items-start leading-7">
                      <span className="mr-3 text-amber-400">-</span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-16 border-t border-zinc-800 pt-6 text-sm text-zinc-500">
          Also see our{' '}
          <Link href={other.href} className="text-amber-400 underline underline-offset-4">
            {other.label}
          </Link>
          .
        </div>
      </div>
    </div>
  );
}