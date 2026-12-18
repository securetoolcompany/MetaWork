import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Package, Shirt, Trophy, Fingerprint, Camera, Medal, Swords, Star } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'merch',
    tag: 'TRACK_01: MERCH_SALES',
    title: 'Sell Merch. Zero Inventory.',
    icon: Package,
    body: 'Create products with your fight photos, logos, and walkout art. List them in your Aisle. When a fan orders, we make and ship it. No warehouse, no box of unsold shirts, and no upfront risk.',
    goals: [
      'Monetize your fanbase between fights.',
      'Launch fight week drops without touching inventory.',
      'Get paid directly from each sale.',
    ],
    deliverables: [
      'Drag-and-drop product designer.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Your own branded Aisle.',
    ],
  },
  {
    id: 'fight-kits',
    tag: 'TRACK_02: FIGHT_KITS',
    title: 'Fight Kits in Minutes. Not Weeks.',
    icon: Shirt,
    body: 'Drag sponsor logos onto your shorts. Drop your corner teamâ€™s patch onto your hoodie. Add your own logo to the chest. No back-and-forth with a designer, and your kit is production-ready.',
    goals: [
      'Stop losing fight weeks to slow kit approvals.',
      'Look professional from your debut to your title fight.',
      'Attract better sponsors with a clean, branded look.',
    ],
    deliverables: [
      'Logo zones for sponsors, corner teams, and your own brand.',
      'Production-ready kit files.',
      'Fulfillment and shipping handled for you.',
    ],
  },
  {
    id: 'fighter-cards',
    tag: 'TRACK_03: FIGHTER_CARDS_AND_FANS',
    title: 'Fighter Cards & Fan Engagement',
    icon: Trophy,
    body: 'Custom fighter trading cards give fans a way to back you and collect your story. Pair them with exclusive content, fight week drops, and a storefront fans can come back to between fights.',
    goals: [
      'Deepen local and online fan engagement.',
      'Give supporters something to collect and share.',
      'Build a fanbase that pays you between fights.',
    ],
    deliverables: [
      'Custom trading cards with your photo, record, and story.',
      'Exclusive content and drops for your supporters.',
      'A storefront fans can find and share.',
    ],
  },
  {
    id: 'highlights',
    tag: 'TRACK_04: HIGHLIGHTS_AND_BRAND',
    title: 'Own Your Highlights',
    icon: Fingerprint,
    body: 'Fight photos, training videos, walkout music, and logos each get a time-stamped record showing you made them. If someone reuses your work, you have proof, and you decide who can license it and on what terms.',
    goals: [
      'Prove who created your photos, videos, and logos.',
      'Keep a verifiable record of your career.',
      'License your image to sponsors on your terms.',
    ],
    deliverables: [
      'Time-stamped authentication records.',
      'A public verification link for each one.',
      'Licensing only when you choose.',
    ],
  },
  {
    id: 'purse',
    tag: 'TRACK_05: TEAM_AND_PURSE_SPLITS',
    title: 'Pay Your Whole Team on Fight Night',
    icon: Medal,
    body: 'A fighter’s purse isn’t just theirs. Coaches, corner men, trainers, nutritionists, and designers all have a cut. Set your split once, and when the purse comes in, everyone on your team is paid automatically. No awkward conversations and no delayed checks.',
    goals: [
      'Eliminate awkward manual payouts to your team.',
      'Build trust with your coaches by showing the split up front.',
      'Settle purse distributions in seconds, not weeks.',
    ],
    deliverables: [
      'Custom percentage splits for each fight.',
      'Payouts to any number of recipients.',
      'A record every team member can check.',
    ],
  },
];

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Your next fight is your next revenue event.</h2>
        <p className="text-zinc-400 leading-relaxed">
          Set up your Fighter Aisle in minutes. Create your fight kit. Pay your team automatically. Every fight, your brand gets stronger.
        </p>
      </div>
    </section>
  );
}

export default function FightersPage() {
  return (
    <IndustryTemplate
      theme="rose"
      breadcrumb="FIGHTERS"
      heroTop="Your talent."
      heroAccent="Your brand."
      heroBody="Sell merch with zero inventory, build your fight kit in minutes, and give fans cards and content to follow your career, all from one storefront."
      primaryCta={{ label: 'Set Up Your Fighter Aisle', href: '/register' }}
      secondaryCta={{ label: 'Create Trading Cards', href: '/athlete-cards' }}
      aisleLine="Your merch, fighter cards, and story in one branded storefront, ready to share with fans and sponsors."
      preserve={{
        heading: 'Your legacy, on the record.',
        body: [
          'Highlights get reposted and training clips get reused. A time-stamped record of your footage, results, and logos documents what you made, and when, and keeps the credit with you.',
          'You train twice a day. You cut weight. You take the fights nobody else will take. And at the end of the night, the rewards don’t always reflect the work you’ve put in.',
          'The fight industry has often been stacked against the athlete. Promoters capture the gate, sponsors own the placement, and social platforms sell ads against your knockouts. A training video you filmed on your phone can rack up thousands of views while someone else earns from your sacrifice. Your walkout music, logo, highlight reel, and training techniques are your intellectual property, and everyone who built your win should be paid when you win.',
        ],
        examples: [
          { icon: Camera, title: 'Highlights & footage', body: 'Authenticate fight photos and training videos.' },
          { icon: Medal, title: 'Fight record & titles', body: 'Keep a lasting record of results, belts, and milestones.' },
          { icon: Swords, title: 'Walkout music & logos', body: 'Document the brand assets that are uniquely yours.' },
          { icon: Star, title: 'Proof itâ€™s yours', body: 'A public link anyone can verify.' },
        ],
      }}
      tracksTitle="Fighter Pipelines"
      tracksIntro="Five ways to build your brand, amateur or pro, in any discipline and any weight class."
      tracks={tracks}
      afterSteps={<Closing />}
    />
  );
}
