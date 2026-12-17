import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Music, Package, Fingerprint, DollarSign, Disc3, Headphones, Users, Mic2 } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'merch',
    tag: 'TRACK_01: MERCH_DROPS',
    title: 'Drop Merch on Every Release',
    icon: Package,
    body: 'Create products with your album art, tour photography, and logos. List them in your Aisle. Fans order, and we make and ship. No warehouse and no box of unsold tees.',
    goals: [
      'Monetize your fanbase between albums and tours.',
      'Launch album-release drops with zero lead time.',
      'Get paid fast, with no upfront risk.',
    ],
    deliverables: [
      'Drag-and-drop product designer.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Direct payouts to you.',
    ],
  },
  {
    id: 'authenticate',
    tag: 'TRACK_02: AUTHENTICATE_YOUR_CATALOG',
    title: 'Authenticate Your Music',
    icon: Fingerprint,
    body: 'Recordings, stems, lyrics, and cover art can each get a time-stamped record showing who made them and when. It’s a lasting proof of authorship that outlives any platform.',
    goals: [
      'Prove authorship and release dates.',
      'Keep a lasting record of your catalog.',
      'License your name, image, and sound only on your terms.',
    ],
    deliverables: [
      'Time-stamped authentication records for tracks and albums.',
      'A public verification link for each release.',
      'Optional licensing and royalties on downstream use.',
    ],
  },
  {
    id: 'splits',
    tag: 'TRACK_03: REVENUE_SPLITS',
    title: 'Pay Your Whole Team',
    icon: DollarSign,
    body: 'Show revenue, merch, and licensing don’t belong to one person. Set splits for your band, producer, manager, and session players once, and every sale pays them automatically.',
    goals: [
      'Eliminate manual payouts after every show.',
      'Keep splits transparent so everyone can verify them.',
      'Handle producer points and session fees without drama.',
    ],
    deliverables: [
      'Percentage splits per project or tour.',
      'Unlimited recipients.',
      'A record every collaborator can check.',
    ],
  },
];

export default function MusiciansPage() {
  return (
    <IndustryTemplate
      theme="emerald"
      breadcrumb="MUSICIANS"
      heroTop="Your music."
      heroAccent="Your money."
      heroBody="Sell merch with every release, authenticate your catalog, and pay your whole band and team automatically. Your sound, your terms."
      primaryCta={{ label: 'Set Up Your Artist Aisle', href: '/register' }}
      secondaryCta={{ label: 'Authenticate Your Music', href: '/mint-authentication' }}
      aisleLine="Your merch, releases, and story in one branded storefront, ready to share with fans."
      preserve={{
        heading: 'You make the music. Keep the record.',
        body: [
          'Your recordings, stems, lyrics, cover art, and name are intellectual property. A time-stamped record documents who made them and when, so credit stays with you.',
        ],
        examples: [
          { icon: Disc3, title: 'Recordings & releases', body: 'Authenticate tracks and albums with a verifiable date.' },
          { icon: Mic2, title: 'Stems & sessions', body: 'Document the work behind the finished song.' },
          { icon: Headphones, title: 'Lyrics & artwork', body: 'Record the words and visuals that go with each release.' },
          { icon: Users, title: 'Credits', body: 'List the band, producers, and players who made it.' },
        ],
      }}
      tracksTitle="Artist Pipelines"
      tracksIntro="From bedroom producer to touring act: sell, authenticate, and share the rewards."
      tracks={tracks}
    />
  );
}