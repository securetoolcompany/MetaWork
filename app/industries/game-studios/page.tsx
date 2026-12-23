import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Gamepad, Shirt, Fingerprint, Users, History, Palette } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'fans',
    tag: 'TRACK_01: FAN_SUPPORT',
    title: 'Fan-Supported Development',
    icon: Users,
    body: 'Funding a game is hard. Let your community support development, and thank them with physical merch of the characters they love.',
    goals: [
      'Bootstrap development without a publisher.',
      'Turn early fans into backers and promoters.',
      'Earn between releases.',
    ],
    deliverables: [
      'A studio Aisle for merch and supporter rewards.',
      'Optional revenue-sharing setup for supporters.',
      'Zero inventory risk.',
    ],
  },
  {
    id: 'merch',
    tag: 'TRACK_02: CHARACTER_MERCH',
    title: 'Characters & Lore into Merch',
    icon: Shirt,
    body: 'Turn character art, logos, and 3D models into apparel and products. Our rendering pipeline converts 3D assets into product mockups.',
    goals: [
      'Monetize characters, logos, and lore physically.',
      'Turn 3D models and lore bibles into physical products.',
      'Launch merch drops with each update.',
      'Reach fans beyond the game.',
    ],
    deliverables: [
      '3D to 2D product rendering pipeline.',
      'Print-on-demand fulfillment.',
      'Your own branded Aisle.',
    ],
  },
  {
    id: 'ip',
    tag: 'TRACK_03: PROTECT_YOUR_IP',
    title: 'Protect Your Concept Art & Lore',
    icon: Fingerprint,
    body: 'Concept art, lore bibles, and early builds are valuable and easy to copy. A time-stamped record shows what you created and when.',
    goals: [
      'Document original IP before release.',
      'Keep a dated history of your designs.',
      'Credit every artist and writer.',
    ],
    deliverables: [
      'IP Vault for concept art and lore.',
      'Time-stamped authentication records.',
      'A public verification link.',
    ],
  },
];

export default function GameStudiosPage() {
  return (
    <IndustryTemplate
      theme="purple"
      breadcrumb="INDIE_GAME_STUDIOS"
      heroTop="Build the game."
      heroAccent="Own the world."
      heroBody="Fund development with fan support, turn your characters into merch, and keep a dated record of your concept art and lore."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Authenticate Your IP', href: '/mint-authentication' }}
      preserve={{
        heading: 'Keep the record of everything you built.',
        body: [
          'Early art, lore, and prototypes are the foundation of your IP. A time-stamped record documents what existed and when, and it stays on record even if tools, accounts, or storefronts change.',
        ],
        examples: [
          { icon: Palette, title: 'Concept art', body: 'Authenticate characters, environments, and key art.' },
          { icon: Gamepad, title: 'Lore & design docs', body: 'Date your world-building before release.' },
          { icon: History, title: 'Build history', body: 'Record milestones and versions.' },
          { icon: Users, title: 'Team credits', body: 'List every contributor.' },
        ],
      }}
      tracksTitle="Studio Pipelines"
      tracksIntro="Fund it, merchandise it, and protect it."
      tracks={tracks}
    />
  );
}