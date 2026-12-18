import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Shirt, Trophy, Camera, Users, Mountain, Medal, Fingerprint, Package } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'sponsor-merch',
    tag: 'TRACK_01: SPONSOR_MERCH',
    title: 'Sponsor Logos on Products. Instantly.',
    icon: Shirt,
    body: 'You already have the deals. Place sponsor logos directly onto products with MetaWork’s visual designer. No design firm, no back-and-forth, no delays. Each sponsor gets dedicated product space in your Aisle. Fans order and we ship globally.',
    goals: [
      'Deliver sponsor exposure beyond the event itself.',
      'Launch event-week drops with zero inventory risk.',
      'Turn sponsor relationships into ongoing revenue.',
    ],
    deliverables: [
      'Drag-and-drop designer with sponsor logo zones.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Direct payouts from each sale.',
    ],
  },
  {
    id: 'athlete-cards',
    tag: 'TRACK_02: ATHLETE_CARDS_AND_FANS',
    title: 'Athlete Cards & Fan Engagement',
    icon: Trophy,
    body: 'Custom athlete trading cards give your fans a way to follow your season. Share your competition calendar, behind-the-scenes training, gear picks, and event-week drops with the people who back you.',
    goals: [
      'Build a loyal community around your career.',
      'Give sponsors a deeper fanbase to reach.',
      'Reward fans with drops and exclusives.',
    ],
    deliverables: [
      'Custom trading cards with your photo, stats, and story.',
      'Exclusive content and merch drops for supporters.',
      'A storefront fans can find and share.',
    ],
  },
  {
    id: 'footage',
    tag: 'TRACK_03: FOOTAGE_AND_IP',
    title: 'Protect Your Name, Face & Footage',
    icon: Camera,
    body: 'Your crash footage, summit photos, and training videos earn views every day, often for someone else. Authenticate your content with a time-stamped record, and license it to sponsors only on terms you choose.',
    goals: [
      'Prove you captured and created your content.',
      'Keep a dated record of your best moments.',
      'License your likeness on transparent terms.',
    ],
    deliverables: [
      'Time-stamped authentication records.',
      'A public verification link for each.',
      'Licensing only when you choose.',
    ],
  },
  {
    id: 'crew',
    tag: 'TRACK_04: CREW_AND_SPLITS',
    title: 'Crew, Filmers & Photographers',
    icon: Users,
    body: 'Behind every run is a crew. When a shared piece of content or a product earns money, set each person’s share once and let every sale pay them automatically.',
    goals: [
      'Credit the filmers and photographers behind your content.',
      'Agree on shares up front.',
      'Stop chasing payments.',
      'Pay coaches, physios, and managers their share automatically.',
      'Settle competition payouts in seconds, not weeks.',
    ],
    deliverables: [
      'Percentage splits for any size of crew.',
      'Automatic payouts.',
      'A record of what everyone agreed to.',
    ],
  },
  {
    id: 'kits',
    tag: 'TRACK_05: COMPETITION_KITS',
    title: 'Competition Kits. Ready Before You Arrive.',
    icon: Shirt,
    body: 'Drag sponsor logos onto your jersey, add your personal logo on the back, and put your coach’s brand on the sleeve. No designer and no weeks of approval cycles. Your kit is production-ready the same day, printed and shipped to wherever you’re competing next.',
    goals: [
      'Fulfill sponsor logo obligations on every competition piece.',
      'Look pro at every event, from local qualifiers to world titles.',
      'Attract higher-tier sponsors with a polished, branded presence.',
    ],
    deliverables: [
      'Visual drag-and-drop kit builder, no design skills needed.',
      'Sponsor logo placement with a live preview.',
      'Production-ready output, printed exactly as you designed it.',
    ],
  },
];

function SponsorValue() {
  return (
    <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
            Your sponsors are already on your side.<br />
            <span className="text-zinc-400">Give them better tools to prove it.</span>
          </h2>
          <p className="text-zinc-400 text-lg leading-relaxed">
            This isn’t about replacing your sponsors or working around them. It’s about making the
            partnership perform better for everyone at the table.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Shirt,
              title: 'Sponsor logos on products, in an afternoon.',
              body: 'You already have the sponsorship agreement. Place sponsor logos directly onto gear, apparel, and accessories with a drag-and-drop designer. What used to take a design firm weeks can take an afternoon. Ship to fans globally with zero inventory risk.',
            },
            {
              icon: Package,
              title: 'Enough catalog that nobody steps on toes.',
              body: 'The product catalog is broad by design. Your energy drink sponsor lives on bottles and shakers, your apparel sponsor on the jersey line, your gear sponsor on bags and cases. Each sponsor gets its own product territory, and each product becomes a revenue stream for you.',
            },
            {
              icon: Fingerprint,
              title: 'Your name, face, and footage on your terms.',
              body: 'Your name, image, likeness, training content, and competition footage can each get a time-stamped record. Sponsors can license them with your explicit permission, and the terms are on record. Your brand is protected, and sponsors know they are working with a professional.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="border border-zinc-800 bg-zinc-950 p-6 border-t-2 border-t-sky-500/50">
              <Icon className="h-6 w-6 text-sky-400 mb-3" />
              <h3 className="font-mono text-lg mb-2">{title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Your next competition is your next revenue event.</h2>
        <p className="text-zinc-400 leading-relaxed">
          Set up your Athlete Aisle in minutes. Authenticate your content. Get your sponsors on products. Pay your team automatically. Every event, your brand gets stronger, and so does theirs.
        </p>
      </div>
    </section>
  );
}

export default function ExtremeAthletesPage() {
  return (
    <IndustryTemplate
      theme="sky"
      breadcrumb="EXTREME_ATHLETES"
      heroTop="Your sponsors"
      heroAccent="love you more."
      heroBody="You send it off cliffs, down mountains, through barrels, and into the unknown. Your sponsors believe in you and put their logos on your back, but the tools to make those partnerships perform are often scattered, slow, and behind the times. MetaWork is your co-pilot: place sponsor logos on gear in minutes, own your content outright, and give sponsors more visibility with less friction and a deeper, more loyal fanbase."
      primaryCta={{ label: 'Set Up Your Athlete Aisle', href: '/register' }}
      secondaryCta={{ label: 'Create Trading Cards', href: '/athlete-cards' }}
      aisleLine="Your merch, sponsor products, and cards in one branded storefront, ready to share with fans and sponsors."
      preserve={{
        heading: 'Keep the record of every line you ride.',
        body: [
          'Competition results, first descents, and the footage behind them are easy to lose and easy to copy. A time-stamped record documents what you did, and when, and credits you for it.',
          'Extreme sports sponsorships are partnerships built on shared risk, shared glory, and genuine belief. The problem isn’t the relationship. It’s the infrastructure. Getting logos on your gear takes weeks of back-and-forth, your content is scattered across platforms that don’t protect your name or likeness, and the products you could be selling with your sponsors’ support are still stuck in a spreadsheet.',
          'MetaWork amplifies your existing sponsor relationships. The catalog is deep enough that each sponsor can live on a different product line with no brand conflicts, and your name, image, likeness, and content get time-stamped records, so sponsors get legitimate access on terms you control.',
        ],
        examples: [
          { icon: Mountain, title: 'Firsts & records', body: 'Document first ascents, descents, and personal bests.' },
          { icon: Camera, title: 'Footage & photos', body: 'Authenticate your content with a verifiable date.' },
          { icon: Medal, title: 'Results & podiums', body: 'Keep a lasting record of competition results.' },
          { icon: Fingerprint, title: 'Proof it’s yours', body: 'A public link anyone can verify.' },
        ],
      }}
      tracksTitle="Athlete Pipelines"
      tracksIntro="Five ways to build your brand, amateur or pro, in any discipline and any season."
      tracks={tracks}
      afterTracks={<SponsorValue />}
      afterSteps={<Closing />}
    />
  );
}
