import { Button } from '@/components/ui/button';
import {
  Terminal, Dumbbell, ArrowRight, ChevronRight, Award, ShieldCheck,
  Shirt, Trophy, Ticket, FileCheck, Target, CheckCircle2, Palette,
  Store, Truck, Stamp, Link2, Users, History
} from 'lucide-react';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Gym%20and%20Martial%20Arts%20Inquiry';

const STEPS = [
  {
    icon: Store,
    title: 'Set up your gym Aisle',
    body: 'Create your branded online store with your logo, colors, and products. Share one link with members, families, and fans.',
    note: 'Your academy, your brand, one link.',
  },
  {
    icon: Palette,
    title: 'Design your gear',
    body: 'Use the design tools to create rash guards, hoodies, walk-out shirts, shorts, and bags. Launch a new drop any month you want.',
    note: 'No $5,000 box of shirts in the back office.',
  },
  {
    icon: Truck,
    title: 'We make it and ship it',
    body: 'When a member orders, we produce the item and ship it straight to them. You never buy, store, or ship inventory.',
    note: 'No upfront costs and no leftover sizes.',
  },
  {
    icon: Stamp,
    title: 'Record promotions and certificates',
    body: 'When a student earns a belt, stripe, or certificate, record who earned it, what it was, the date, and who awarded it. We create a tamper-evident, time-stamped record.',
    note: 'The record is tied to the academy and the instructor, not just a piece of paper.',
  },
  {
    icon: Link2,
    title: 'Anyone can verify it',
    body: 'Each record comes with a public verification link. Students can share it with a new gym, a tournament, or a future employer.',
    note: 'Proof that travels with the student.',
  },
];

type NeedProps = {
  id: string;
  tag: string;
  title: string;
  intro: ReactNode;
  goalsTitle?: string;
  goals: string[];
  deliverablesTitle?: string;
  deliverables: string[];
  icon: ComponentType<{ className?: string }>;
  tone?: 'dark' | 'light';
  children?: ReactNode;
};

function NeedSection({
  id, tag, title, intro, goalsTitle = 'Why gyms use it', goals,
  deliverablesTitle = 'What you get', deliverables, icon: Icon,
  tone = 'dark', children,
}: NeedProps) {
  return (
    <section
      id={id}
      className={`px-8 py-24 border-b border-zinc-800/50 scroll-mt-8 ${
        tone === 'dark' ? 'bg-zinc-950' : 'bg-zinc-900/20'
      }`}
    >
      <div className="max-w-7xl mx-auto relative overflow-hidden border border-zinc-800 bg-zinc-900/30 p-8 md:p-12">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Icon className="w-48 h-48" />
        </div>
        <div className="relative z-10 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1">
            <div className="inline-flex items-center rounded bg-rose-500/10 px-2 py-1 text-xs font-mono text-rose-400 mb-4 border border-rose-500/20">
              {tag}
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-4">{title}</h2>
            <div className="text-sm text-zinc-400 leading-relaxed">{intro}</div>
            {children && <div className="mt-6">{children}</div>}
          </div>
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="flex items-center text-sm font-bold text-white mb-3">
                <Target className="mr-2 h-4 w-4 text-rose-400" /> {goalsTitle}
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {goals.map((g) => (
                  <li key={g} className="flex items-start">
                    <span className="text-rose-400 mr-2">-</span> {g}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="flex items-center text-sm font-bold text-white mb-3">
                <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" /> {deliverablesTitle}
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {deliverables.map((d) => (
                  <li key={d} className="flex items-start">
                    <span className="text-emerald-400 mr-2">-</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function GymsFitnessPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-rose-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-24 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-rose-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10 max-w-4xl">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-rose-400 transition-colors">INDUSTRIES</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-rose-400">GYMS_AND_MARTIAL_ARTS_MODULE</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Brand your gym. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-red-600">Prove every promotion.</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-8 max-w-2xl">
            Sell custom gear with zero inventory, and give your students
            verified records of every belt, stripe, and certificate they earn.
            You built the community. Now capture the value.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/login">
              <Button size="lg" className="h-12 px-8 bg-rose-600 hover:bg-rose-700 text-white rounded-none font-mono shadow-[0_0_20px_rgba(225,29,72,0.2)]">
                <Terminal className="mr-2 h-4 w-4" /> Get Your Gym Aisle
              </Button>
            </Link>
            <a href="#belts">
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono"
              >
                Authenticate Belts <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* WHAT DOES YOUR GYM NEED */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              What does your gym need?
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Start with one and add the rest when you&apos;re ready. They
              all run from the same account.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                href: '#belts',
                icon: Award,
                title: 'Belts & ranks',
                body: 'A definitive record of who earned what belt, and who awarded it.',
              },
              {
                href: '#certificates',
                icon: FileCheck,
                title: 'Certificates & progression',
                body: 'Seminars, instructor certifications, attendance milestones, and awards.',
              },
              {
                href: '#gear',
                icon: Shirt,
                title: 'Gear & merch',
                body: 'Rash guards, hoodies, and walk-out shirts with no inventory.',
              },
              {
                href: '#fighters',
                icon: Trophy,
                title: 'Fighter cards',
                body: 'Collectible cards that help your community fund your fighters.',
              },
              {
                href: '#events',
                icon: Ticket,
                title: 'Events & tickets',
                body: 'Verifiable tickets for smokers, tournaments, and seminars.',
              },
              {
                href: '#how-it-works',
                icon: Dumbbell,
                title: 'How it works',
                body: 'Set up your Aisle, design gear, and issue records in five steps.',
              },
            ].map(({ href, icon: Icon, title, body }) => (
              <a
                key={title}
                href={href}
                className="group border border-zinc-800 bg-zinc-900/30 p-6 hover:border-rose-500/40 transition-all"
              >
                <Icon className="h-6 w-6 text-rose-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-2 flex items-center">
                  {title}
                  <ArrowRight className="ml-2 h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-rose-400" />
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* BELTS & RANKS */}
      <NeedSection
        id="belts"
        tag="NEED_01: BELTS_AND_RANKS"
        icon={Award}
        title="A definitive record of every belt"
        intro={
          <>
            <p className="mb-3">
              Paper certificates get lost, and rank claims are hard to check.
              With MetaWork, every promotion becomes a permanent,
              time-stamped record showing who earned which belt, when, and who
              awarded it, along with a photo of the student receiving it.
            </p>
            <p>
              Students can prove their rank anywhere, and your academy&apos;s
              lineage stays on the record.
            </p>
          </>
        }
        goalsTitle="What the record shows"
        goals={[
          'The student and the rank or stripe earned.',
          'A photo of the student receiving the award.',
          'The date of the promotion.',
          'The instructor who awarded it.',
          'The academy and affiliation behind it.',
        ]}
        deliverables={[
          'Tamper-evident, time-stamped promotion records.',
          'Photo evidence of the moment, attached to the record.',
          'A public verification link for each record.',
          'A permanent history of every student’s progression.',
          'Protection against false rank claims.',
        ]}
      >
        <a href="/mint-authentication">
          <Button className="h-11 px-6 bg-rose-600 hover:bg-rose-700 text-white rounded-none font-mono">
            Start authenticating <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </a>
      </NeedSection>

      {/* CERTIFICATES & PROGRESSION */}
      <NeedSection
        id="certificates"
        tone="light"
        tag="NEED_02: CERTIFICATES_AND_PROGRESSION"
        icon={FileCheck}
        title="Certificates for everything you reward"
        intro={
          <p>
            Belts are just the start. Any achievement your gym recognizes can
            become a verified record, the same way schools can verify report
            cards and diplomas.
          </p>
        }
        goalsTitle="What you can issue"
        goals={[
          'Belt promotions and stripes.',
          'Seminar and workshop completion.',
          'Instructor and coaching certifications.',
          'Attendance milestones, challenges, and awards.',
        ]}
        deliverables={[
          'One system for every kind of certificate.',
          'Records students keep after they leave your gym.',
          'Shareable proof for tournaments, new gyms, and employers.',
          'A stronger reason to stay and keep progressing.',
        ]}
      />

      {/* GEAR & MERCH */}
      <NeedSection
        id="gear"
        tag="NEED_03: GEAR_AND_MERCH"
        icon={Shirt}
        title="Infinite merchandising, zero inventory"
        intro={
          <p>
            Stop tying up $5,000 in t-shirt inventory that sits in a box in the
            back office. Design gear in minutes, sell it from your Aisle, and
            we print and ship every order.
          </p>
        }
        goals={[
          'Eliminate dead stock and upfront costs.',
          'Offer an expanded catalog: shorts, hoodies, bags, and more.',
          'Launch limited-edition drops for seminars and belt promotions.',
          'Let members wear your brand.',
        ]}
        deliverables={[
          'Drag-and-drop design tools.',
          'Print-on-demand fulfillment with shipping to your members.',
          'A public-facing Aisle for your gym.',
          'Designs you own and control.',
        ]}
      />

      {/* FIGHTER CARDS */}
      <NeedSection
        id="fighters"
        tone="light"
        tag="NEED_04: FIGHTER_CARDS"
        icon={Trophy}
        title="Fighter cards that fund the journey"
        intro={
          <p>
            Fight camps are expensive. Turn your amateur and pro fighters into
            collectible trading cards that fans, family, and teammates buy to
            support the fighter&apos;s training, medicals, and travel.
          </p>
        }
        goals={[
          'Crowdfund camp costs, travel, and training gear.',
          'Deepen local fan engagement and gym loyalty.',
          'Give active competitors a new income stream.',
          'Create keepsakes for the community.',
        ]}
        deliverables={[
          'Custom digital and collectible trading cards.',
          'Fighter profiles with photos and records.',
          'Your Aisle as the place fans buy.',
          'Support for NIL-style opportunities where they apply.',
        ]}
      />

      {/* EVENTS & TICKETS */}
      <NeedSection
        id="events"
        tag="NEED_05: EVENTS_AND_TICKETS"
        icon={Ticket}
        title="Verifiable tickets for your events"
        intro={
          <p>
            Hosting an in-house smoker, a grappling tournament, or a
            masterclass? Sell verifiable digital tickets without handing a
            cut to a legacy platform.
          </p>
        }
        goals={[
          'Cut ticket fraud and scalping.',
          'Offer VIP and lifetime-access options.',
          'Sell tickets and event gear together.',
          'Keep more of what the event earns.',
        ]}
        deliverables={[
          'Digital tickets tied to the buyer.',
          'QR code check-in at the door.',
          'Event-branded merch in the same Aisle.',
          'A simple sales page for each event.',
        ]}
      />

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center rounded bg-rose-500/10 px-2 py-1 text-xs font-mono text-rose-400 mb-6 border border-rose-500/20">
              HOW_IT_WORKS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Running MetaWork at your gym,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-red-600">
                step by step.
              </span>
            </h2>
          </div>

          <div>
            {STEPS.map(({ icon: Icon, title, body, note }, i) => (
              <div key={title} className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="h-10 w-10 rounded-full bg-rose-500 text-black flex items-center justify-center font-bold text-sm font-mono shrink-0">
                    {i + 1}
                  </div>
                  {i < STEPS.length - 1 && <div className="w-px flex-1 bg-zinc-800 mt-3" />}
                </div>
                <div className={`flex-1 ${i < STEPS.length - 1 ? 'pb-14' : ''}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="h-5 w-5 text-rose-400" />
                    <h3 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
                  </div>
                  <p className="text-zinc-400 leading-relaxed mb-4">{body}</p>
                  <div className="bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-300">
                    {note}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFIED RECORD MOCKUP */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-bold tracking-tight mb-3">
              What a verified promotion looks like
            </h2>
            <p className="text-zinc-400 leading-relaxed">
              A sample record. Anyone with the link can see it, and no one can
              quietly change it.
            </p>
          </div>

          <div className="rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl">
            <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex justify-between">
              <div className="flex gap-2"><div className="h-3 w-3 rounded-full bg-red-500/20" /><div className="h-3 w-3 rounded-full bg-yellow-500/20" /></div>
              <span className="text-[10px] font-mono text-rose-400">/verify/rank-record</span>
            </div>
            <div className="p-8 font-mono text-sm space-y-4">
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>STUDENT:</span><span className="text-zinc-300">SAMPLE STUDENT</span>
              </div>
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>RANK_AWARDED:</span><span className="text-rose-400">BLUE BELT</span>
              </div>
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>AWARDED_BY:</span><span className="text-zinc-300">SAMPLE INSTRUCTOR</span>
              </div>
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>ACADEMY:</span><span className="text-zinc-300">SAMPLE ACADEMY</span>
              </div>
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>DATE:</span><span className="text-zinc-300">2026-12-16</span>
              </div>
              <div className="mt-4 text-xs text-zinc-400 pt-4 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-400">RECORD VERIFIED. TIME-STAMPED AND UNALTERED.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 border-t border-zinc-800/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <Dumbbell className="w-[800px] h-[800px]" />
        </div>
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            Build the brand. Prove the progress.
          </h2>
          <p className="text-zinc-400 mb-10 text-lg">
            Launch your gym Aisle with zero inventory, and start giving your
            students records they can show with pride.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/login">
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-8 bg-white text-black hover:bg-zinc-200 rounded-none font-bold tracking-wide"
              >
                Get Your Gym Aisle
              </Button>
            </Link>
            <a href={MAILTO}>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-14 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono"
              >
                Ask a Question <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}