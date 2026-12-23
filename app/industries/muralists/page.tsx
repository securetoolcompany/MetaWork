import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Landmark, Store, Users, Camera, History, Fingerprint, Palette } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'document',
    tag: 'TRACK_01: DOCUMENT_AND_PRESERVE',
    title: 'Record Every Mural',
    icon: Landmark,
    body: 'Murals get painted over, weathered, and torn down. Create a lasting record of each piece in all its glory, so its story and your name as the artist live on.',
    goals: [
      'Document the finished piece, the process, and the location.',
      'Prove who painted it, when, and for whom.',
      'Keep a record even if the wall is lost.',
      'Document every mural, sculpture, and installation at its best.',
    ],
    deliverables: [
      'Secure storage of your photos, with a time-stamped record.',
      'Details like title, address, date, client, and crew.',
      'A public verification link for cities, clients, and the community.',
    ],
  },
  {
    id: 'local-shops',
    tag: 'TRACK_02: LOCAL_RETAIL',
    title: 'Sell Your Art in Local Shops',
    icon: Store,
    body: 'Turn your mural designs into prints, apparel, and products that local shops, cafes, and restaurants can carry with nothing to stock. No more screen-printing in your garage: we handle production and global shipping, and you just provide the art. You get paid directly from sales.',
    goals: [
      'Put your work on shelves near the wall it came from.',
      'Earn from a mural after the paint is dry.',
      'Build a following in your own neighborhood.',
    ],
    deliverables: [
      'Your own Aisle, with merchandising help.',
      'Print-on-demand production and shipping.',
      'Direct payouts from each sale.',
      'Set a flat fee or a percentage per use when others license your art.',
    ],
  },
  {
    id: 'crews',
    tag: 'TRACK_03: CREWS_AND_SPLITS',
    title: 'Crews & Collaborations',
    icon: Users,
    body: 'Big walls take teams. Set each person’s share once, and every sale pays everyone automatically. Credit stays with everyone who helped paint.',
    goals: [
      'Agree on percentages before the first brushstroke.',
      'Credit every artist on the piece.',
      'Skip the spreadsheets and the awkward follow-ups.',
    ],
    deliverables: [
      'Percentage splits across any number of collaborators.',
      'Automatic payouts on products and licenses.',
      'A permanent record of who agreed to what.',
    ],
  },
];

export default function MuralistsPage() {
  return (
    <IndustryTemplate
      theme="purple"
      breadcrumb="MURALISTS_AND_PUBLIC_ARTISTS"
      heroTop="Your mural may fade."
      heroAccent="Its record won’t."
      heroBody="Document public art so the piece, its story, and your name as the artist live on. Then turn your designs into products that local shops can carry with zero inventory."
      primaryCta={{ label: 'Preserve a Mural', href: '/mint-authentication' }}
      secondaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      preserve={{
        heading: 'Disaster can happen anytime. Keep the record.',
        body: [
          'Weather, repaints, demolition, and fire all end murals. A time-stamped record keeps the photos, details, and credit for the work, even when the wall is gone.',
          'Murals, paintings, sculpture, installations, and illustrations can all be documented, authenticated, and shared with a public verification link. In a world of endless copies and AI imitation, a time-stamped proof of origin shows you were first.',
        ],
        examples: [
          { icon: Camera, title: 'The finished piece', body: 'High-quality photos of the mural at its best.' },
          { icon: History, title: 'The history', body: 'Location, date, client, and the story behind it.' },
          { icon: Users, title: 'The crew', body: 'Everyone who painted it, credited on the record.' },
          { icon: Fingerprint, title: 'Proof it’s yours', body: 'A verifiable record showing you created it first.' },
        ],
      }}
      tracksTitle="Muralist Pipelines"
      tracksIntro="Record the work, sell what comes from it, and share the rewards with your crew."
      tracks={tracks}
    />
  );
}