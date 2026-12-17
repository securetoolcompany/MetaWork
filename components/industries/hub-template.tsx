import { Button } from '@/components/ui/button';
import {
  Terminal, ChevronRight, ArrowRight, Store, Box, Stamp, Percent,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import { THEMES, type ThemeName } from '@/components/industries/industry-template';

type Icon = ComponentType<{ className?: string }>;

export type HubIndustry = {
  href: string;
  title: string;
  icon: Icon;
  body: string;
  tags?: string[];
};

export type HubTemplateProps = {
  theme: ThemeName;
  breadcrumb: string;
  heroTop: string;
  heroAccent: string;
  heroBody: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  aisleLine?: string;
  industriesTitle: string;
  industriesIntro: string;
  industries: HubIndustry[];
  preserveLine: { heading: string; body: string };
  heroImage?: { src: string; alt: string };
  extra?: ReactNode;
};

export default function HubTemplate(p: HubTemplateProps) {
  const t = THEMES[p.theme];
  const n = p.industries.length;
  const gridCols =
    n === 2 || n === 4 ? 'lg:grid-cols-2' : n === 5 ? 'lg:grid-cols-6' : 'lg:grid-cols-3';
  const spanFor = (i: number) =>
    n === 5 ? (i < 3 ? 'lg:col-span-2' : 'lg:col-span-3') : '';

  return (
    <div className={`flex flex-col min-h-screen bg-zinc-950 text-zinc-50 ${t.sel}`}>

      {/* HERO */}
      <section className="relative px-8 pt-24 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] ${t.glow} blur-[120px] rounded-full pointer-events-none`} />
        {p.heroImage && (
          <div className="pointer-events-none absolute right-8 top-12 bottom-0 hidden w-[38%] lg:block">
            <img
              src={p.heroImage.src}
              alt={p.heroImage.alt}
              loading="eager"
              className="h-full w-full object-cover object-top"
              style={{
                maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
              }}
            />
          </div>
        )}
        <div className={`relative z-10 max-w-4xl ${p.heroImage ? 'lg:max-w-[55%]' : ''}`}>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-white">INDUSTRIES</Link>
            <ChevronRight className="h-3 w-3" />
            <span className={t.text}>{p.breadcrumb}</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            {p.heroTop} <br />
            <span className={`text-transparent bg-clip-text bg-gradient-to-r ${t.grad}`}>{p.heroAccent}</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-8 max-w-2xl">{p.heroBody}</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={p.primaryCta.href}>
              <Button size="lg" className={`h-12 px-8 ${t.btn} text-white rounded-none font-mono`}>
                <Terminal className="mr-2 h-4 w-4" /> {p.primaryCta.label}
              </Button>
            </Link>
            {p.secondaryCta && (
              <Link href={p.secondaryCta.href}>
                <Button size="lg" variant="outline" className="h-12 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono">
                  {p.secondaryCta.label} <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* INDUSTRIES IN THIS HUB */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 max-w-3xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{p.industriesTitle}</h2>
            <p className="text-zinc-400 text-lg leading-relaxed">{p.industriesIntro}</p>
          </div>
          <div className={`grid gap-6 md:grid-cols-2 ${gridCols}`}>
            {p.industries.map(({ href, title, icon: Icon, body, tags }, i) => (
              <Link
                key={href}
                href={href}
                className={`group flex flex-col border border-zinc-800 bg-zinc-900/40 p-6 transition-all ${t.hover} ${spanFor(i)} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500`}
              >
                <div className="mb-5 flex items-start justify-between">
                  <span className={`inline-flex rounded ${t.soft} p-3 ${t.text} border ${t.line}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <ArrowRight className="h-5 w-5 text-zinc-600 transition-all group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-zinc-400">{body}</p>
                {tags && (
                  <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] text-zinc-500">
                    {tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-zinc-950 border border-zinc-800">{tag}</span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {p.extra}

      {/* SHARED FOUNDATION */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-10">
            What every MetaWork account includes
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Store, title: 'Your Aisle is your storefront', body: p.aisleLine ?? 'One branded online store with your products, your story, and your link.' },
              { icon: Box, title: 'Zero inventory', body: 'Products are made when ordered. No upfront costs, no storage, no unsold stock.' },
              { icon: Stamp, title: 'Preserve & authenticate', body: p.preserveLine.body },
              { icon: Percent, title: 'Fair splits & payouts', body: 'Set collaborator percentages once. Every sale pays everyone their share automatically.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className={`bg-zinc-950 border border-zinc-800 border-t-2 p-6 ${t.hover}`}>
                <Icon className={`h-8 w-8 ${t.text} mb-3`} />
                <h3 className="font-mono text-lg mb-2">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRESERVATION HEADLINE + PROMISE */}
      <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto grid gap-6 md:grid-cols-2">
          <div className="border border-zinc-800 bg-zinc-900/40 p-8">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-5`}>
              <Stamp className="h-3.5 w-3.5" /> PRESERVATION_AND_PROOF
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-3">{p.preserveLine.heading}</h2>
            <p className="text-sm leading-6 text-zinc-400">{p.preserveLine.body}</p>
          </div>
          <div className="border border-zinc-800 bg-zinc-900/40 p-8">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-5`}>
              <ShieldCheck className="h-3.5 w-3.5" /> OUR_PROMISE
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-3">We never sell your data.</h2>
            <p className="text-sm leading-6 text-zinc-400">
              Not to anyone, and not to AI training companies. Your art, IP, products, and ideas are safe
              with MetaWork and stay attributed to you. Read our{' '}
              <Link href="/privacy" className={`${t.text} underline underline-offset-4`}>privacy policy</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight mb-6">Ready to get started?</h2>
          <p className="text-zinc-400 mb-10 text-lg">Set up your Aisle in minutes, with no inventory and no upfront cost.</p>
          <Link href={p.primaryCta.href}>
            <Button size="lg" className="h-14 px-8 bg-white text-black hover:bg-zinc-200 rounded-none font-bold tracking-wide">
              {p.primaryCta.label}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
