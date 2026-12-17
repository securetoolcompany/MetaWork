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
    ],
    deliverables: [
      'Percentage splits for any size of crew.',
      'Automatic payouts.',
      'A record of what everyone agreed to.',
    ],
  },
];

export default function ExtremeAthletesPage() {
  return (
    <IndustryTemplate
      theme="sky"
      breadcrumb="EXTREME_ATHLETES"
      heroTop="Your sponsors"
      heroAccent="love you more."
      heroBody="Place sponsor logos on gear in minutes, own your content, and give fans a closer look at your season. Win together with the people who back you."
      primaryCta={{ label: 'Set Up Your Athlete Aisle', href: '/register' }}
      secondaryCta={{ label: 'Create Trading Cards', href: '/athlete-cards' }}
      aisleLine="Your merch, sponsor products, and cards in one branded storefront, ready to share with fans and sponsors."
      preserve={{
        heading: 'Keep the record of every line you ride.',
        body: [
          'Competition results, first descents, and the footage behind them are easy to lose and easy to copy. A time-stamped record documents what you did, and when, and credits you for it.',
        ],
        examples: [
          { icon: Mountain, title: 'Firsts & records', body: 'Document first ascents, descents, and personal bests.' },
          { icon: Camera, title: 'Footage & photos', body: 'Authenticate your content with a verifiable date.' },
          { icon: Medal, title: 'Results & podiums', body: 'Keep a lasting record of competition results.' },
          { icon: Fingerprint, title: 'Proof it’s yours', body: 'A public link anyone can verify.' },
        ],
      }}
      tracksTitle="Athlete Pipelines"
      tracksIntro="Four ways to build your brand, amateur or pro, in any discipline and any season."
      tracks={tracks}
    />
  );
}
