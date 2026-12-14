import { Button } from '@/components/ui/button';
import {
  Terminal, ChevronRight, Target, AlertTriangle, Heart, Palette, Package,
  Truck, Coins, Megaphone, CalendarDays, Users, Store, Shirt, Lightbulb,
  TrendingUp, Tag, Handshake
} from 'lucide-react';
import Link from 'next/link';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Nonprofit%20Fundraising%20Inquiry';

const STEPS = [
  {
    icon: Palette,
    title: 'Design products your supporters want',
    body: 'Choose from 600+ products and add your logo, mission artwork, or campaign design. Apparel, drinkware, bags, and more, all branded to your cause.',
    note: 'Your brand, your message, on products people actually use.',
  },
  {
    icon: Tag,
    title: 'Set your own prices',
    body: 'You decide what each product sells for, so you control how much every purchase contributes to your cause.',
    note: 'Price for your audience and your goals.',
  },
  {
    icon: Store,
    title: 'Launch your online store',
    body: 'Your products live in an always-open MetaWork store. Share the link by email, social media, at events, and on your website.',
    note: 'Open year-round, not just during a campaign.',
  },
  {
    icon: Truck,
    title: 'We produce and ship every order',
    body: 'Each item is made after it is ordered and shipped directly to the buyer. You never buy, store, or ship inventory.',
    note: 'No upfront costs, no boxes in the garage, no unsold stock.',
  },
];

export default function NonProfitsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-amber-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-4 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-amber-500/6 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-amber-400 transition-colors">
              INDUSTRIES
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-amber-400">NONPROFIT_FUNDRAISING_MODULE</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Fundraising that never<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              stops working for you.
            </span>
          </h1>

          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-4 max-w-3xl">
            MetaWork lets nonprofits, clubs, and community groups create their
            own branded products and sell them online to supporters, with no
            inventory, no upfront cost, and no shipping on your end.
          </p>

          <p className="text-xl text-zinc-200 leading-relaxed font-semibold mb-8 max-w-3xl">
            Add a steady stream of product sales to your donations.
            <span className="text-amber-400"> We make it, ship it, and handle the logistics.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a href={MAILTO}>
              <Button
                size="lg"
                className="h-12 px-8 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-none font-mono shadow-[0_0_20px_rgba(217,119,6,0.25)]"
              >
                <Terminal className="mr-2 h-4 w-4" /> Start Fundraising With Products
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-8">
            <AlertTriangle className="h-3.5 w-3.5" />
            SYSTEM_WARNING: FUNDRAISER_FATIGUE_DETECTED
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Another event. Another ask. Another box of unsold t-shirts.
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                If you run a nonprofit, you are always fundraising: galas,
                drives, peer-to-peer campaigns, appeals. Each one takes
                volunteer hours, and donor fatigue is real.
              </p>
              <p>
                Traditional merchandise fundraising adds more work and risk:
                buying inventory up front, storing it, guessing sizes, and
                shipping orders yourself.{' '}
                <strong className="text-zinc-200">
                  That risk is why many groups never try it.
                </strong>
              </p>
            </div>
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-amber-400">
                  MetaWork turns merchandise into a low-effort revenue stream.
                </strong>{' '}
                Supporters get something they will use and wear. You get
                funds, and your cause shows up wherever they go.
              </p>
              <p>
                It works alongside your donations, not instead of them.{' '}
                <strong className="text-zinc-200">
                  Every product is another way for people to support your mission.
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY IT WORKS */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              <Heart className="h-3 w-3" />
              AUGMENT_YOUR_DONATIONS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              More ways to give.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                Zero inventory.
              </span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Give supporters an easy way to back your cause that also spreads
              your message.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Package,
                title: 'No inventory, no upfront cost',
                body: 'Products are produced after an order is placed. You never buy stock or carry unsold items.',
              },
              {
                icon: Truck,
                title: 'We handle fulfillment',
                body: 'Orders are printed and shipped directly to your supporters. No packing, no post office runs.',
              },
              {
                icon: Tag,
                title: 'You set the prices',
                body: 'Choose what each product sells for and how much goes to your cause.',
              },
              {
                icon: CalendarDays,
                title: 'Always on',
                body: 'Your store stays open between campaigns, so supporters can give any day of the year.',
              },
              {
                icon: Megaphone,
                title: 'Supporters become ambassadors',
                body: 'Every shirt, mug, and tote carries your name and mission into the community.',
              },
              {
                icon: Coins,
                title: 'Support that adds up',
                body: 'Small purchases from many supporters build a steady revenue stream next to your donations.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              HOW_IT_WORKS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              From idea to income,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                step by step.
              </span>
            </h2>
          </div>

          <div>
            {STEPS.map(({ icon: Icon, title, body, note }, i) => (
              <div key={title} className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="h-10 w-10 rounded-full bg-amber-500 text-black flex items-center justify-center font-bold text-sm font-mono shrink-0">
                    {i + 1}
                  </div>
                  {i < STEPS.length - 1 && <div className="w-px flex-1 bg-zinc-800 mt-3" />}
                </div>
                <div className={`flex-1 ${i < STEPS.length - 1 ? 'pb-14' : ''}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="h-5 w-5 text-amber-400" />
                    <h3 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
                  </div>
                  <p className="text-zinc-400 leading-relaxed mb-4">{body}</p>
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 flex gap-3">
                    <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-300">{note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Made for groups that are always fundraising.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              If your mission depends on community support, product sales can
              work alongside everything else you already do.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Nonprofits & charities',
                body: 'Branded merchandise for your cause, available all year.',
              },
              {
                icon: Users,
                title: 'Clubs & community groups',
                body: 'Fund activities, trips, and projects without a car wash.',
              },
              {
                icon: Handshake,
                title: 'Campaigns & events',
                body: 'Limited-edition designs for galas, runs, walks, and drives.',
              },
              {
                icon: TrendingUp,
                title: 'Peer-to-peer fundraisers',
                body: 'Give your champions a simple link to share with their networks.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-400" /> We help you get started
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Tell us about your cause and your supporters. We will help you
                choose products and set up your store, so your first campaign
                is easy to launch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 border-t border-zinc-800/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <Shirt className="w-[800px] h-[800px]" />
        </div>
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            Turn your supporters&apos; enthusiasm into steady funding.
          </h2>
          <p className="text-zinc-400 mb-10 text-lg">
            No inventory. No upfront cost. No shipping. Just products your
            community wants to buy, and funds for the work you do.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href={MAILTO}>
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-8 bg-white text-black hover:bg-zinc-200 rounded-none font-bold tracking-wide"
              >
                Start Fundraising With Products
              </Button>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}