import { Button } from '@/components/ui/button';
import {
  Terminal, ChevronRight, Target, CheckCircle2, Store, Box, Stamp,
  Percent, Link2, Truck, Palette, ShieldCheck, EyeOff, Lock, BadgeCheck,
  History, CreditCard,
} from 'lucide-react';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

export const THEMES = {
  purple: { text: 'text-purple-400', soft: 'bg-purple-500/10', line: 'border-purple-500/20', hover: 'hover:border-purple-500/30', glow: 'bg-purple-500/5', grad: 'from-purple-400 to-violet-500', btn: 'bg-purple-600 hover:bg-purple-700', sel: 'selection:bg-purple-500/30', dot: 'bg-purple-500', note: 'text-purple-300' },
  sky: { text: 'text-sky-400', soft: 'bg-sky-500/10', line: 'border-sky-500/20', hover: 'hover:border-sky-500/30', glow: 'bg-sky-500/5', grad: 'from-sky-400 to-cyan-300', btn: 'bg-sky-600 hover:bg-sky-700', sel: 'selection:bg-sky-500/30', dot: 'bg-sky-500', note: 'text-sky-300' },
  orange: { text: 'text-orange-400', soft: 'bg-orange-500/10', line: 'border-orange-500/20', hover: 'hover:border-orange-500/30', glow: 'bg-orange-500/5', grad: 'from-orange-400 to-red-500', btn: 'bg-orange-600 hover:bg-orange-700', sel: 'selection:bg-orange-500/30', dot: 'bg-orange-500', note: 'text-orange-300' },
  pink: { text: 'text-pink-400', soft: 'bg-pink-500/10', line: 'border-pink-500/20', hover: 'hover:border-pink-500/30', glow: 'bg-pink-500/5', grad: 'from-pink-400 to-fuchsia-500', btn: 'bg-pink-600 hover:bg-pink-700', sel: 'selection:bg-pink-500/30', dot: 'bg-pink-500', note: 'text-pink-300' },
  emerald: { text: 'text-emerald-400', soft: 'bg-emerald-500/10', line: 'border-emerald-500/20', hover: 'hover:border-emerald-500/30', glow: 'bg-emerald-500/5', grad: 'from-emerald-400 to-teal-500', btn: 'bg-emerald-600 hover:bg-emerald-700', sel: 'selection:bg-emerald-500/30', dot: 'bg-emerald-500', note: 'text-emerald-300' },
  amber: { text: 'text-amber-400', soft: 'bg-amber-500/10', line: 'border-amber-500/20', hover: 'hover:border-amber-500/30', glow: 'bg-amber-500/5', grad: 'from-amber-400 to-orange-500', btn: 'bg-amber-600 hover:bg-amber-700', sel: 'selection:bg-amber-500/30', dot: 'bg-amber-500', note: 'text-amber-300' },
  rose: { text: 'text-rose-400', soft: 'bg-rose-500/10', line: 'border-rose-500/20', hover: 'hover:border-rose-500/30', glow: 'bg-rose-500/5', grad: 'from-rose-400 to-red-600', btn: 'bg-rose-600 hover:bg-rose-700', sel: 'selection:bg-rose-500/30', dot: 'bg-rose-500', note: 'text-rose-300' },
} as const;

export type ThemeName = keyof typeof THEMES;
type Icon = ComponentType<{ className?: string }>;

export type Track = {
  id: string;
  tag: string;
  title: string;
  icon: Icon;
  body: string;
  goals: string[];
  deliverables: string[];
};

export type Step = { icon: Icon; title: string; body: string; note: string };

export type IndustryTemplateProps = {
  theme: ThemeName;
  breadcrumb: string;
  heroTop: string;
  heroAccent: string;
  heroBody: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  aisleLine?: string;
  preserve: {
    heading: string;
    body: string[];
    examples: { icon: Icon; title: string; body: string }[];
  };
  tracksTitle: string;
  tracksIntro: string;
  tracks: Track[];
  steps?: Step[];
  extra?: ReactNode;
  heroImage?: { src: string; alt: string };
  afterTracks?: ReactNode;
  digitalCards?: ReactNode;
  afterSteps?: ReactNode;
};

const DEFAULT_STEPS: Step[] = [
  { icon: Store, title: 'Set up your Aisle', body: 'Create your branded online storefront with your logo, colors, and products. Share one link with customers, supporters, and fans.', note: 'Your Aisle is your storefront.' },
  { icon: Palette, title: 'Create your products', body: 'Use the design tools to put your art, logo, or brand on products from a catalog of hundreds of options.', note: 'Launch a new product any time.' },
  { icon: Truck, title: 'We make it and ship it', body: 'When someone orders, we produce the item and ship it to them. You never buy, store, or ship inventory.', note: 'No upfront costs and no unsold stock.' },
  { icon: Stamp, title: 'Preserve and authenticate', body: 'Create a time-stamped record of what you made or awarded. It shows who, what, and when, and comes with a public verification link.', note: 'Proof that outlasts the original.' },
  { icon: Percent, title: 'Split and get paid', body: 'Set percentage splits for collaborators once. Every sale pays everyone their share automatically.', note: 'No spreadsheets and no chasing payments.' },
];

function CardsComingSoon({ t }: { t: (typeof THEMES)[ThemeName] }) {
  return (
    <section className="px-8 py-20 bg-zinc-900/20 border-b border-zinc-800/50">
      <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-8 md:p-12">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-6`}>
          <CreditCard className="h-3.5 w-3.5" /> COMING_SOON
        </div>
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Digital cards are on the way.</h2>
        <p className="text-zinc-400 leading-relaxed max-w-3xl">
          Every MetaWork Aisle will be able to offer its own digital card, a way to bring your most loyal
          supporters closer with early access and exclusive drops. We have not released digital cards yet,
          and we will announce them here when they are ready.
        </p>
      </div>
    </section>
  );
}

export default function IndustryTemplate(p: IndustryTemplateProps) {
  const t = THEMES[p.theme];
  const steps = p.steps ?? DEFAULT_STEPS;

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
            <Link href="/industries" className={`hover:${t.text}`}>INDUSTRIES</Link>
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

      {/* SHARED FOUNDATION */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Store, title: 'Your Aisle is your storefront', body: p.aisleLine ?? 'One branded online store with your products, your story, and your link. Share it anywhere.' },
            { icon: Box, title: 'Zero inventory', body: 'Products are made when they are ordered. No upfront costs, no storage, no unsold stock.' },
            { icon: Stamp, title: 'Preserve & authenticate', body: 'Create a lasting, time-stamped record of what you make or award, with a public verification link.' },
            { icon: Percent, title: 'Fair splits & payouts', body: 'Set collaborator percentages once. Every sale pays everyone their share automatically.' },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className={`bg-zinc-950 border border-zinc-800 border-t-2 p-6 ${t.hover}`}>
              <Icon className={`h-8 w-8 ${t.text} mb-3`} />
              <h3 className="font-mono text-lg mb-2">{title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRESERVATION */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 relative overflow-hidden">
        <div className="max-w-5xl mx-auto relative z-10 border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-8`}>
            <History className="h-3.5 w-3.5" /> PRESERVATION_AND_PROOF
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">{p.preserve.heading}</h2>
          <div className="space-y-4 text-zinc-400 leading-relaxed font-light max-w-3xl">
            {p.preserve.body.map((para) => <p key={para}>{para}</p>)}
          </div>
          <div className="mt-10 grid sm:grid-cols-2 gap-4">
            {p.preserve.examples.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-4 border border-zinc-800 bg-zinc-950/70 p-5">
                <Icon className={`mt-1 h-5 w-5 shrink-0 ${t.text}`} />
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs leading-5 text-zinc-500">
            A MetaWork record documents and authenticates your work. It does not replace insurance,
            copyright registration, official records, or legal advice, and it does not guarantee that
            the original file or physical work is preserved.
          </p>
        </div>
      </section>

      {p.extra}

      {/* TRACKS */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{p.tracksTitle}</h2>
            <p className="text-zinc-400 text-lg leading-relaxed max-w-3xl">{p.tracksIntro}</p>
          </div>
          <div className="space-y-12">
            {p.tracks.map(({ id, tag, title, icon: Icon, body, goals, deliverables }) => (
              <div key={id} id={id} className={`scroll-mt-8 border border-zinc-800 bg-zinc-900/30 p-8 ${t.hover} transition-all group relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Icon className="w-48 h-48" />
                </div>
                <div className="relative z-10 grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1">
                    <div className={`inline-flex items-center rounded ${t.soft} px-2 py-1 text-xs font-mono ${t.text} mb-4 border ${t.line}`}>{tag}</div>
                    <h3 className="text-2xl font-bold mb-4">{title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
                  </div>
                  <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-white mb-3"><Target className={`mr-2 h-4 w-4 ${t.text}`} /> Goals</h4>
                      <ul className="space-y-2 text-xs text-zinc-400">
                        {goals.map((g) => <li key={g} className="flex items-start"><span className={`${t.text} mr-2`}>-</span> {g}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-white mb-3"><CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" /> What you get</h4>
                      <ul className="space-y-2 text-xs text-zinc-400">
                        {deliverables.map((d) => <li key={d} className="flex items-start"><span className="text-emerald-400 mr-2">-</span> {d}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {p.afterTracks}

      {/* DIGITAL CARDS (default coming-soon section; pass digitalCards to override, null to hide) */}
      {p.digitalCards === null ? null : (
        <div id="digital-cards" className="scroll-mt-8">{p.digitalCards ?? <CardsComingSoon t={t} />}</div>
      )}

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className={`inline-flex items-center rounded ${t.soft} px-2 py-1 text-xs font-mono ${t.text} mb-6 border ${t.line}`}>HOW_IT_WORKS</div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
              How it works, <span className={`text-transparent bg-clip-text bg-gradient-to-r ${t.grad}`}>step by step.</span>
            </h2>
          </div>
          {steps.map(({ icon: Icon, title, body, note }, i) => (
            <div key={title} className="flex gap-6 md:gap-10">
              <div className="flex flex-col items-center">
                <div className={`h-10 w-10 rounded-full ${t.dot} text-black flex items-center justify-center font-bold text-sm font-mono shrink-0`}>{i + 1}</div>
                {i < steps.length - 1 && <div className="w-px flex-1 bg-zinc-800 mt-3" />}
              </div>
              <div className={`flex-1 ${i < steps.length - 1 ? 'pb-14' : ''}`}>
                <div className="flex items-center gap-3 mb-4">
                  <Icon className={`h-5 w-5 ${t.text}`} />
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
                </div>
                <p className="text-zinc-400 leading-relaxed mb-4">{body}</p>
                <div className={`${t.soft} border ${t.line} p-4 text-sm ${t.note}`}>{note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {p.afterSteps}

      {/* UNDER THE HOOD */}
      <section className="px-8 py-20 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-8 md:p-12">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-6`}>
            <Link2 className="h-3.5 w-3.5" /> UNDER_THE_HOOD
          </div>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Blockchain under the hood. Nothing to learn.</h2>
          <p className="text-zinc-400 leading-relaxed max-w-3xl mb-8">
            MetaWork runs on Algorand, a public blockchain known for speed and security. You never have to
            think about it. It works quietly in the background to keep your records and payouts tamper-proof.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: ShieldCheck, title: 'Built for the quantum era', body: 'Algorand protects its record of history with quantum-resistant signatures selected by NIST, so it is designed for a future with quantum computers.' },
              { icon: Lock, title: 'Secured by cryptography', body: 'Records and payouts are locked in by the network, not stored in a spreadsheet that anyone can edit.' },
              { icon: Store, title: 'Plain-English tools', body: 'You work with products, records, and payouts. The technology stays in the background.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-950/70 p-5">
                <Icon className={`h-5 w-5 ${t.text} mb-3`} />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DATA PROMISE */}
      <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-8 md:p-12">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded ${t.soft} border ${t.line} ${t.text} text-xs font-mono mb-6`}>
            <ShieldCheck className="h-3.5 w-3.5" /> OUR_PROMISE
          </div>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">We never sell your data. Not to anyone.</h2>
          <p className="text-zinc-400 leading-relaxed max-w-3xl mb-8">
            That includes AI training companies. Your art, IP, products, and ideas are safe with MetaWork,
            and they stay attributed to you.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: EyeOff, title: 'No data sales', body: 'We do not sell or rent your information, and we do not hand your work to AI companies.' },
              { icon: Lock, title: 'Your work stays yours', body: 'Anything you license is licensed by your choice, on your terms.' },
              { icon: BadgeCheck, title: 'Attributed to you', body: 'Authentication records show who created a work and when.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-950/70 p-5">
                <Icon className={`h-5 w-5 ${t.text} mb-3`} />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-zinc-500">
            Read our <Link href="/privacy" className={`${t.text} underline underline-offset-4`}>privacy policy</Link> and{' '}
            <Link href="/terms" className={`${t.text} underline underline-offset-4`}>terms</Link>.
          </p>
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