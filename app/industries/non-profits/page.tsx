import IndustryTemplate, { type Track, type Step } from '@/components/industries/industry-template';
import {
  Palette, Tag, Store, Truck, CalendarDays, Handshake, TrendingUp, Users,
  AlertTriangle, Award, Stamp, Heart, Camera,
} from 'lucide-react';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Nonprofit%20Fundraising%20Inquiry';

const steps: Step[] = [
  { icon: Palette, title: 'Design products your supporters want', body: 'Choose from 600+ products and add your logo, mission artwork, or campaign design. Apparel, drinkware, bags, and more, all branded to your cause.', note: 'Your brand, your message, on products people actually use.' },
  { icon: Tag, title: 'Set your own prices', body: 'You decide what each product sells for, so you control how much every purchase contributes to your cause.', note: 'Price for your audience and your goals.' },
  { icon: Store, title: 'Launch your online store', body: 'Your products live in an always-open MetaWork store. Share the link by email, social media, at events, and on your website.', note: 'Open year-round, not just during a campaign.' },
  { icon: Truck, title: 'We produce and ship every order', body: 'Each item is made after it is ordered and shipped directly to the buyer. You never buy, store, or ship inventory.', note: 'No upfront costs, no boxes in the garage, no unsold stock.' },
];

const tracks: Track[] = [
  {
    id: 'always-on',
    tag: 'TRACK_01: ALWAYS_ON_FUNDRAISING',
    title: 'A Store That Never Closes',
    icon: CalendarDays,
    body: 'Your store stays open between campaigns, so supporters can give any day of the year. Every shirt, mug, and tote carries your name and mission into the community.',
    goals: [
      'Add a steady stream of product sales to your donations.',
      'Turn supporters into ambassadors.',
      'Stop buying inventory you may never sell.',
    ],
    deliverables: [
      'A branded online store for your cause.',
      'Print-on-demand production and shipping.',
      'You set the prices and decide how much goes to your cause.',
    ],
  },
  {
    id: 'campaigns',
    tag: 'TRACK_02: CAMPAIGNS_AND_EVENTS',
    title: 'Limited Designs for Galas, Runs & Drives',
    icon: Handshake,
    body: 'Launch limited-edition designs for galas, runs, walks, and drives. Supporters get something to remember the event by, and you get funds without carrying stock.',
    goals: [
      'Add merchandise to every campaign and event.',
      'Create urgency with limited designs.',
      'Reach people who can’t attend.',
    ],
    deliverables: [
      'Event-specific products and collections.',
      'QR codes and links for tables and programs.',
      'Sales tracking by campaign.',
    ],
  },
  {
    id: 'peer-to-peer',
    tag: 'TRACK_03: PEER_TO_PEER',
    title: 'Give Your Champions a Link to Share',
    icon: TrendingUp,
    body: 'Your most passionate supporters already want to help. Give them a simple link to share with their networks and a product they’re proud to wear.',
    goals: [
      'Make it easy for champions to fundraise.',
      'Reach new audiences through your supporters.',
      'Keep the process simple for volunteers.',
    ],
    deliverables: [
      'Shareable store and product links.',
      'No inventory, packing, or shipping for volunteers.',
      'A single place to track sales.',
    ],
  },
  {
    id: 'clubs-groups',
    tag: 'TRACK_04: CLUBS_AND_COMMUNITY_GROUPS',
    title: 'Clubs & Community Groups',
    icon: Users,
    body: 'Fund activities, trips, and projects without another car wash. Small purchases from many supporters add up to steady funding.',
    goals: [
      'Fund programs year-round.',
      'Give members a product they’re proud of.',
      'Keep volunteers focused on the mission.',
    ],
    deliverables: [
      'A store for your group.',
      'Fast-launch product templates.',
      'We help you choose products and set up.',
    ],
  },
];

function Problem() {
  return (
    <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono mb-8">
          <AlertTriangle className="h-3.5 w-3.5" /> FUNDRAISER_FATIGUE
        </div>
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
          Another event. Another ask. Another box of unsold t-shirts.
        </h2>
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
            <p>
              If you run a nonprofit, you are always fundraising: galas, drives, peer-to-peer campaigns,
              appeals. Each one takes volunteer hours, and donor fatigue is real.
            </p>
            <p>
              Traditional merchandise fundraising adds more work and risk: buying inventory up front, storing
              it, guessing sizes, and shipping orders yourself.{' '}
              <strong className="text-zinc-200">That risk is why many groups never try it.</strong>
            </p>
          </div>
          <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
            <p>
              <strong className="text-rose-400">MetaWork turns merchandise into a low-effort revenue stream.</strong>{' '}
              Supporters get something they will use and wear. You get funds, and your cause shows up wherever
              they go.
            </p>
            <p>
              It works alongside your donations, not instead of them.{' '}
              <strong className="text-zinc-200">Every product is another way for people to support your mission.</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">We help you get started.</h2>
        <p className="text-zinc-400 leading-relaxed mb-8 max-w-3xl">
          Tell us about your cause and your supporters. We will help you choose products and set up your
          store, so your first campaign is easy to launch. If your mission depends on community support,
          product sales can work alongside everything else you already do.
        </p>
        <h3 className="text-xl md:text-2xl font-bold tracking-tight mb-3">Turn your supporters� enthusiasm into steady funding.</h3>
        <p className="text-zinc-400 leading-relaxed mb-6 max-w-3xl">
          No inventory. No upfront cost. No shipping. Just products your community wants to buy, and funds for
          the work you do.
        </p>
        <a href={MAILTO} className="inline-flex h-12 items-center bg-rose-600 px-8 font-mono text-white hover:bg-rose-700">
          Start Fundraising With Products
        </a>
      </div>
    </section>
  );
}

export default function NonProfitsPage() {
  return (
    <IndustryTemplate
      theme="rose"
      breadcrumb="NONPROFITS_AND_CHARITIES"
      heroTop="Fundraising that never"
      heroAccent="stops working for you."
      heroBody="Create your own branded products and sell them online to supporters, with no inventory, no upfront cost, and no shipping on your end. We make it, ship it, and handle the logistics."
      primaryCta={{ label: 'Start Fundraising With Products', href: MAILTO }}
      secondaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      aisleLine="Your cause’s own store, open all year, with every product another way to support your mission."
      preserve={{
        heading: 'Keep the record of the work you do.',
        body: [
          'Nonprofits build a history of campaigns, volunteers, and milestones. A time-stamped record can document your campaign artwork, volunteer recognition, and key achievements, so the story stays accurate and the credit stays with the people who earned it.',
        ],
        examples: [
          { icon: Palette, title: 'Campaign artwork', body: 'Authenticate the designs behind your campaigns.' },
          { icon: Award, title: 'Volunteer recognition', body: 'Issue verifiable certificates and awards.' },
          { icon: Camera, title: 'Event moments', body: 'Keep a dated record of galas, runs, and drives.' },
          { icon: Heart, title: 'Milestones', body: 'Document the impact you’ve achieved over the years.' },
        ],
      }}
      tracksTitle="Nonprofit Pipelines"
      tracksIntro="Four ways to add product sales next to your donations, with zero inventory."
      tracks={tracks}
      steps={steps}
      extra={<Problem />}
      afterSteps={<Closing />}
    />
  );
}
