import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Camera, Shirt, Users, Fingerprint, Palette, History } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'prints',
    tag: 'TRACK_01: PRINTS_AND_PRODUCTS',
    title: 'Photos into Products',
    icon: Shirt,
    body: 'Turn your best shots into prints, apparel, and home goods with no inventory to buy or ship. Let other designers on MetaWork license your images for their own lines and earn royalties while you keep shooting.',
    goals: [
      'Earn from work you have already shot.',
      'Offer fans and clients physical versions of your photos.',
      'Get paid when others license your images.',
    ],
    deliverables: [
      'Your own Aisle with zero inventory.',
      'Print and product catalog built from your photos.',
      'Royalties paid on licensed use.',
    ],
  },
  {
    id: 'proof',
    tag: 'TRACK_02: PROOF_OF_ORIGIN',
    title: 'Prove It Was Your Shot',
    icon: Fingerprint,
    body: 'Photos get reposted, cropped, and used without credit. A time-stamped record shows what you shot and when, giving you something solid to point to if your work is taken.',
    goals: [
      'Back up your claim with proof of origin.',
      'Keep a dated record of originals and edits.',
      'Protect images before they are published.',
    ],
    deliverables: [
      'IP Vault for RAW files, edits, and contact sheets.',
      'Time-stamped authentication records.',
      'A public verification link.',
    ],
  },
  {
    id: 'collabs',
    tag: 'TRACK_03: COLLABORATOR_SPLITS',
    title: 'Fair Splits with Your Crew',
    icon: Users,
    body: 'Shoots take a team. Set the split between photographer, retoucher, stylist, and model once, and every sale pays everyone automatically.',
    goals: [
      'Agree on shares before the shoot.',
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

export default function PhotographersPage() {
  return (
    <IndustryTemplate
      theme="purple"
      breadcrumb="PHOTOGRAPHERS"
      heroTop="Shoot it once."
      heroAccent="Earn from it again."
      heroBody="Turn your photos into prints and products, with proof that you took them first and fair splits for everyone on the shoot."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Authenticate Your Photos', href: '/mint-authentication' }}
      preserve={{
        heading: 'Keep a dated record of every shot.',
        body: [
          'A time-stamped record of your originals, edits, and series shows what you shot and when, and it stays on record even if your files, accounts, or platforms disappear.',
        ],
        examples: [
          { icon: Camera, title: 'Original shots', body: 'Lock in a dated record before images go public.' },
          { icon: Palette, title: 'Series & portfolios', body: 'Authenticate finished collections and key edits.' },
          { icon: History, title: 'Edit history', body: 'Show how an image developed from capture to final.' },
          { icon: Users, title: 'Credits', body: 'Record who shot, retouched, and styled each piece.' },
        ],
      }}
      tracksTitle="Photographer Pipelines"
      tracksIntro="Sell your prints, protect your originals, and share the work fairly."
      tracks={tracks}
    />
  );
}
