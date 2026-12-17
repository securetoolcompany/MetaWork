import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Paintbrush, Shirt, Users, Fingerprint, Palette, History } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'merch',
    tag: 'TRACK_01: MERCH_AND_LICENSING',
    title: 'Characters into Merch',
    icon: Shirt,
    body: 'Turn your character designs and comic panels into products, and let other designers on MetaWork license your art for their own lines, earning you royalties while you focus on drawing.',
    goals: [
      'Decouple income from active client commissions.',
      'Earn when others use your art.',
      'Offer fans physical versions of their favorite characters.',
    ],
    deliverables: [
      'Your own Aisle with zero inventory.',
      'Public licensing catalog integration.',
      'Royalties paid on licensed use.',
    ],
  },
  {
    id: 'proof',
    tag: 'TRACK_02: PROOF_OF_ORIGIN',
    title: 'Prove It Was You',
    icon: Fingerprint,
    body: 'Art gets reposted, traced, and copied. A time-stamped record shows what you made and when, giving you something solid to point to if your work is taken.',
    goals: [
      'Stop art theft with proof of origin.',
      'Keep a dated record of every design and revision.',
      'Protect characters before they go public.',
    ],
    deliverables: [
      'IP Vault for layers, character sheets, and drafts.',
      'Time-stamped authentication records.',
      'A public verification link.',
    ],
  },
  {
    id: 'teams',
    tag: 'TRACK_03: WRITER_ARTIST_SPLITS',
    title: 'Writer, Artist & Colorist Splits',
    icon: Users,
    body: 'Comics are team work. Set the split between writer, artist, colorist, and letterer once, and every sale pays everyone automatically.',
    goals: [
      'Agree on shares before launch.',
      'Credit every contributor.',
      'End payment chasing.',
    ],
    deliverables: [
      'Percentage splits for any size of team.',
      'Automatic payouts.',
      'A record of what everyone agreed to.',
    ],
  },
];

export default function IllustratorsPage() {
  return (
    <IndustryTemplate
      theme="purple"
      breadcrumb="ILLUSTRATORS_AND_WEBTOON_ARTISTS"
      heroTop="Draw it once."
      heroAccent="Earn from it again."
      heroBody="Turn characters and comic panels into merch and licensed products, with proof that you made them first and fair splits for your whole team."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Authenticate Your Art', href: '/mint-authentication' }}
      preserve={{
        heading: 'Keep a dated record of every design.',
        body: [
          'A time-stamped record of your characters, panels, and revisions shows what you made and when, and it stays on record even if your files, accounts, or platforms disappear.',
        ],
        examples: [
          { icon: Palette, title: 'Characters & designs', body: 'Lock in a dated record before they go public.' },
          { icon: Paintbrush, title: 'Comic panels & pages', body: 'Authenticate finished work and key revisions.' },
          { icon: History, title: 'Revision history', body: 'Show how a design developed over time.' },
          { icon: Users, title: 'Credits', body: 'Record who wrote, drew, and colored each piece.' },
        ],
      }}
      tracksTitle="Illustrator Pipelines"
      tracksIntro="Sell your characters, protect your originals, and share the work fairly."
      tracks={tracks}
    />
  );
}