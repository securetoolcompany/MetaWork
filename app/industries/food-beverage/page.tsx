import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Beer, Store, Truck, Package, Coffee, ShieldCheck, Fingerprint, Stamp, Palette } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'merch',
    tag: 'TRACK_01: ON_DEMAND_MERCH',
    title: 'Branded Merch with QR Ordering',
    icon: Package,
    body: 'Launch t-shirts, mugs, glassware, and aprons without boxes in the back room. Sell them through your website or with QR codes on your tables, and we print and ship every order.',
    goals: [
      'Turn regulars into walking billboards.',
      'Earn high-margin revenue with no inventory risk.',
      'Launch seasonal and limited drops.',
    ],
    deliverables: [
      'Drag-and-drop product designer.',
      'Print-on-demand production and shipping.',
      'A branded Aisle plus QR codes for tables and counters.',
    ],
  },
  {
    id: 'brewery',
    tag: 'TRACK_02: CRAFT_BREWERY',
    title: 'Mug Clubs & Taproom Loyalty',
    icon: Beer,
    body: 'Upgrade the traditional mug club. Offer members lifetime discounts, a vote on new beer flavors, VIP access, early releases, and members-only merch, with a digital pass thatâ€™s easy to verify at the door.',
    goals: [
      'Build a die-hard local marketing base.',
      'Reward your best regulars.',
      'Add merch income alongside the taproom.',
    ],
    deliverables: [
      'Digital member passes for VIP taproom events.',
      'Members-only merch drops in your Aisle.',
      'Artwork and label records for your beers.',
    ],
  },
  {
    id: 'cafe',
    tag: 'TRACK_03: INDEPENDENT_CAFE',
    title: 'Community-Backed Growth',
    icon: Coffee,
    body: 'Ready for location #2? Don’t give up 40% of your business to an angel investor. Your regulars already believe in you, and they’re your neighbors, so they’ll buy their coffee from you instead of a chain. Explore optional community support for your next build-out, set up with clear terms. Funding structures involve legal and regulatory requirements, so weâ€™ll work through them with you.',
    goals: [
      'Raise capital for equipment and leases without predatory terms.',
      'Retain operational control.',
      'Turn neighbors into advocates.',
      'Generate day-one cash for equipment like canning lines or fermenters.',
    ],
    deliverables: [
      'Optional Revenue Pool setup, where available for your situation.',
      'A live progress tracker for supporters.',
      'Merch and rewards for the people who back you.',
    ],
  },
  {
    id: 'food-truck',
    tag: 'TRACK_04: FOOD_TRUCK',
    title: 'From Four Wheels to a Storefront',
    icon: Truck,
    body: 'Use your social following to launch an apparel line, then funnel 100% of those merch profits into a transparent pool toward a permanent location.',
    goals: [
      'Monetize your digital audience with physical goods.',
      'Bridge mobile operations and fixed retail.',
    ],
    deliverables: [
      'On-demand Aisle for your truckâ€™s merch.',
      'QR code ordering for lines at the truck.',
    ],
  },
];

function CultFollowing() {
  return (
    <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <Coffee className="w-96 h-96" />
      </div>
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="inline-flex items-center rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-8">
          <ShieldCheck className="mr-2 h-3.5 w-3.5" /> Your brand is an asset
        </div>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Monetizing the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-500">cult following.</span>
            </h2>
            <p className="text-lg text-zinc-400 leading-relaxed font-light mb-6">
              Food and beverage is low-margin, yet it builds some of the most loyal communities. You pour
              your soul into a craft beer label, a signature cafe look, or a legendary hot sauce. When
              regulars want to rep your brand outside the taproom, you either order boxes of merch that sit
              unsold, or you miss the chance.
            </p>
            <p className="text-lg text-zinc-400 leading-relaxed font-light">
              Recording your can art, mascot, and signature designs gives you time-stamped proof that theyâ€™re
              yours. Then your Aisle turns them into hoodies, glassware, and accessories that patrons order on
              demand, with no inventory risk.
            </p>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-800 p-8 font-mono text-sm space-y-6">
            <div className="border-l-2 border-emerald-500 pl-4">
              <div className="text-emerald-400 mb-1">THE_PROBLEM:</div>
              <div className="text-zinc-500 text-xs">Lookalike branding, recipe copying, and the cash tied up in unsold merch.</div>
            </div>
            <div className="border-l-2 border-emerald-500 pl-4">
              <div className="text-emerald-400 mb-1">THE_METAWORK_ANSWER:</div>
              <div className="text-zinc-500 text-xs">Time-stamped records for your art and brand, plus an on-demand Aisle that monetizes your following.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FoodBeveragePage() {
  return (
    <IndustryTemplate
      theme="emerald"
      breadcrumb="FOOD_AND_BEVERAGE"
      heroTop="Reward your regulars."
      heroAccent="Brand your craft."
      heroBody="Cafes, breweries, restaurants, and food trucks: sell branded merch with zero inventory, build loyalty programs, and protect the look your community loves."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Authenticate Your Brand', href: '/mint-authentication' }}
      aisleLine="Your branded merch store, linked from your website and from QR codes on your tables and counters."
      preserve={{
        heading: 'Keep proof of what makes you, you.',
        body: [
          'Your label art, mascot, menu design, and signature look are part of what customers love. A time-stamped record shows when you created them and who made them.',
        ],
        examples: [
          { icon: Palette, title: 'Label & can art', body: 'Authenticate the artwork behind your products.' },
          { icon: Fingerprint, title: 'Logos & mascots', body: 'Record your marks with a verifiable date.' },
          { icon: Stamp, title: 'Signature recipes', body: 'Keep a dated record of your original creations.' },
          { icon: Store, title: 'Your story', body: 'Document the history of your brand.' },
        ],
      }}
      tracksTitle="Hospitality Pipelines"
      tracksIntro="Four ways for independent restaurants, breweries, cafes, and food trucks to grow without heavy debt."
      tracks={tracks}
      extra={<CultFollowing />}
    />
  );
}
