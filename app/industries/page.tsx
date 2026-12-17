import HubTemplate from '@/components/industries/hub-template';
import { Palette, Trophy, Sparkles, Store, GraduationCap, Heart } from 'lucide-react';

export default function IndustriesPage() {
  return (
    <HubTemplate
      theme="sky"
      breadcrumb="ALL_INDUSTRIES"
      heroTop="Find your path."
      heroAccent="Build what’s next."
      heroBody="MetaWork helps creators, athletes, businesses, schools, and nonprofits sell with zero inventory, keep a lasting record of their work, and share the rewards fairly. Pick the group that fits you."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Visit the Showroom', href: '/showroom' }}
      industriesTitle="Who MetaWork is for"
      industriesIntro="Choose a group to see the industries inside it, with tools and examples for each."
      industries={[
        { href: '/industries/creators', title: 'Creators & Artists', icon: Palette, body: 'Muralists, musicians, illustrators, photographers, and game studios.', tags: ['PRESERVATION', 'MERCH', 'SPLITS'] },
        { href: '/industries/athletes', title: 'Athletes', icon: Trophy, body: 'Fighters, extreme athletes, student athletes, and event promoters.', tags: ['TRADING_CARDS', 'MERCH', 'NIL'] },
        { href: '/industries/influencers', title: 'Influencers', icon: Sparkles, body: 'Turn your audience into customers with your own merch line.', tags: ['MERCH', 'SPONSORS'] },
        { href: '/industries/local-businesses', title: 'Local Businesses', icon: Store, body: 'Gyms, retailers, food and beverage, beauty, and corporate gifting.', tags: ['LOCAL_ARTISTS', 'B2B', 'GEAR'] },
        { href: '/industries/education', title: 'Schools & Clubs', icon: GraduationCap, body: 'Year-round fundraising and real-world business learning for students.', tags: ['FUNDRAISING', 'CTE', 'RECORDS'] },
        { href: '/industries/non-profits', title: 'Nonprofits', icon: Heart, body: 'Branded products that add steady income next to donations.', tags: ['FUNDRAISING', 'NO_INVENTORY'] },
      ]}
      preserveLine={{
        heading: 'Proof that lasts.',
        body: 'Create a time-stamped record of what you make or award, with a public verification link.',
      }}
    />
  );
}
