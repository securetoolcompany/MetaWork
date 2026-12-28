import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import {
  Shirt, Users, Megaphone, Archive, Ticket, Star, Trophy, AlertTriangle,
  BarChart2, DollarSign, Stamp, Fingerprint,
} from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'fighter-merch',
    tag: 'TRACK_01: FIGHTER_MERCH_BUNDLES',
    title: 'Your Fighters Are Already Selling. Give Them More to Sell.',
    icon: Shirt,
    body: 'Every fighter on your card is texting family, friends, and their hometown crew to come out. With MetaWork, those people can buy a ticket plus a shirt with their fighter’s name and face on it. The fighter pushes it harder because it’s their brand, and you capture the upside on both.',
    goals: [
      'Turn every fighter’s personal network into a higher-value sale.',
      'Give fighters a reason to sell harder.',
      'Capture merch margin with zero inventory risk.',
    ],
    deliverables: [
      'Per-fighter merch with their name, image, and fight date.',
      'Shareable bundle links, ready for a text or story.',
      'Print-on-demand fulfillment: fans order, we ship.',
    ],
  },
  {
    id: 'retention',
    tag: 'TRACK_02: FIGHTER_RETENTION',
    title: 'Fighters Come Back Because You Give Them More',
    icon: Users,
    body: 'A fighter who can sell merch, document their career, and grow a fanbase through your promotion has a reason to sign with you again. Your promotion becomes the place where fighters build a brand, not just collect a purse.',
    goals: [
      'Retain top fighters without outbidding competitors on purse alone.',
      'Attract rising talent that values brand-building.',
      'Build a roster with real loyalty to your promotion.',
    ],
    deliverables: [
      'Fighter merch Aisles with nothing for you to manage.',
      'Custom fighter trading cards.',
      'Authentication records for fighters’ highlights and results.',
    ],
  },
  {
    id: 'sponsors',
    tag: 'TRACK_03: SPONSOR_VISIBILITY',
    title: 'Your Sponsors Travel Beyond the Arena',
    icon: Megaphone,
    body: 'A sponsor’s brand doesn’t have to stop at the banner. Place sponsor logos on event cards, ticket bundles, and fighter merch so the brand goes home with fans, and offer tiered packages that reach past fight night.',
    goals: [
      'Offer sponsorships that outlast the event.',
      'Build tiered packages: arena, card, and merch.',
      'Give sponsors something tangible to show their partners.',
      'Charge more for sponsorships that last beyond the event.',
      'Retain sponsors long-term because they can prove their return.',
    ],
    deliverables: [
      'Sponsor logo zones on cards, bundles, and products.',
      'Event-branded merch in your Aisle.',
      'Sales and bundle activity you can share in sponsor reports.',
      'A post-event sponsor report, ready for your debrief.',
    ],
  },
  {
    id: 'archive',
    tag: 'TRACK_04: EVENT_ARCHIVE',
    title: 'Keep the Record of Every Event',
    icon: Archive,
    body: 'Every event you run is part of your promotion’s history. A time-stamped record of the full card, results, and moments keeps that history verifiable, and gives fans a collectible to remember each night by.',
    goals: [
      'Build an archive of events you’ve already produced.',
      'Give fans a lasting keepsake from each night.',
      'Credit fighters and officials accurately.',
    ],
    deliverables: [
      'Time-stamped event records: card, results, and date.',
      'A public verification link for each event.',
      'Commemorative event cards, sold alone or bundled with tickets.',
    ],
  },
  {
    id: 'keeps-earning',
    tag: 'TRACK_05: EVENTS_THAT_KEEP_EARNING',
    title: 'The Event Keeps Earning After It’s Over',
    icon: DollarSign,
    body: 'Most promotions earn until the final bell. With MetaWork, the events you’ve already produced can keep paying. License highlight clips, and see what each past event is still earning in one place.',
    goals: [
      'Generate income from events you’ve already produced, with no extra work.',
      'Build a revenue catalog that grows with every event you run.',
      'Turn your archive of past events into ongoing income.',
    ],
    deliverables: [
      'Highlight and content licensing, with usage fees paid to the promotion.',
      'A revenue view for every past event.',
    ],
  },
];

function Extras() {
  return (
    <>
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-8">
            <AlertTriangle className="h-3.5 w-3.5" /> REVENUE_LEFT_ON_THE_TABLE
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Every ticket sold is leaving money on the table.
          </h2>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                A ticket gets a fan through the door. That’s it. No bundle, no collectible, no reason to buy
                early or come back. When the arena goes dark, your sponsors’ banners go with it.
              </p>
              <p>
                You’re leaving money on the table at every event, not because you’re running it wrong, but
                because the tools haven’t existed to capture it.
              </p>
            </div>
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-amber-400">MetaWork plugs in as a revenue layer.</strong> Tickets become
                bundles, fighters become retention assets, and your sponsors’ brands travel with every card
                and product that goes home.
              </p>
              <p>
                You don’t integrate a new system or retrain staff. You run your event exactly as you do
                today, and MetaWork layers revenue on top.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
            <Star className="h-3 w-3" /> FLAGSHIP_PRODUCT
          </div>
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]">
                The Event Card.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                  Your night, remembered.
                </span>
              </h2>
              <p className="text-zinc-400 leading-relaxed font-light mb-6 text-lg">
                Every event you run can have its own Event Card: a collectible that captures the full card,
                results, and moments. Sold bundled with tickets, it raises your average order value from the
                start.
              </p>
              <p className="text-zinc-400 leading-relaxed font-light">
                Early buyers can get presale priority on your next event, which creates a reason to buy before
                the next card is even announced. After fight night, it becomes a keepsake fans hold on to.
              </p>
            </div>
            <div className="space-y-3">
              {[
                { icon: Ticket, label: 'Bundled with tickets to raise average order value' },
                { icon: BarChart2, label: 'Full card, results, and highlights, updated after the event' },
                { icon: Users, label: 'Presale priority for early holders on your next event' },
                { icon: Trophy, label: 'A lasting keepsake fans can show off' },
                { icon: DollarSign, label: 'Sponsor logos on every card' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3 px-4 py-3 bg-zinc-900/50 border border-zinc-800">
                  <Icon className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="text-sm text-zinc-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Your next event is your next revenue record.</h2>
        <p className="text-zinc-400 leading-relaxed">
          Plug MetaWork in before your next fight night. No new staff and no new systems, just more revenue
          from the event you were already going to run, and ongoing income from every event after that.
        </p>
      </div>
    </section>
  );
}

export default function PromotionsPage() {
  return (
    <IndustryTemplate
      theme="amber"
      breadcrumb="PROMOTIONS_AND_EVENT_ORGANIZERS"
      heroTop="More revenue."
      heroAccent="Every event."
      heroBody="You handle the venue, the card, the sanctioning, and the production. MetaWork plugs into the event you’re already running: more per ticket, happier fighters, and sponsors with reach beyond fight night."
      primaryCta={{ label: 'Set Up Your Promotion Aisle', href: '/register' }}
      secondaryCta={{ label: 'Authenticate an Event', href: '/mint-authentication' }}
      aisleLine="Your promotion’s own storefront for event cards, ticket bundles, fighter merch, and sponsor products."
      preserve={{
        heading: 'Every event, on the record.',
        body: [
          'Fight cards, results, and highlights are easy to lose track of over the years. A time-stamped record documents each event, who competed, and what happened, so your promotion’s history stays accurate.',
        ],
        examples: [
          { icon: Trophy, title: 'Fight cards & results', body: 'Document every bout, result, and title.' },
          { icon: Stamp, title: 'Event records', body: 'Record the date, venue, and details of each event.' },
          { icon: Fingerprint, title: 'Fighter credits', body: 'Credit the athletes and officials involved.' },
          { icon: Ticket, title: 'Commemorative cards', body: 'Keepsakes tied to a verifiable event record.' },
        ],
      }}
      tracksTitle="Promotion Pipelines"
      tracksIntro="Five revenue channels that run alongside your event, not instead of anything you already do."
      tracks={tracks}
      extra={<Extras />}
      afterSteps={<Closing />}
    />
  );
}
