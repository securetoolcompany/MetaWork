import HubTemplate from '@/components/industries/hub-template';
import { Palette, Trophy, Sparkles, Store, GraduationCap, Heart } from 'lucide-react';

function ReadySection() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Ready to get started?</h2>
        <p className="text-zinc-400 leading-relaxed mb-4">
          MetaWork powers supply chains, fundraising, and records across industries. Setup takes minutes, and
          you can launch your first products right away.
        </p>
        <p className="text-zinc-400 leading-relaxed mb-8">
          Under the hood, MetaWork runs on the Algorand blockchain, which helps keep your records and earnings
          secure. You get the benefits without the jargon.
        </p>
        <a href="/login" className="inline-flex h-12 items-center bg-sky-600 px-8 font-mono text-white hover:bg-sky-700">
          Set Up Your Aisle
        </a>
      </div>
    </section>
  );
}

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
      extra={<ReadySection />}
      preserveLine={{
        heading: 'Proof that lasts.',
        body: 'Create a time-stamped record of what you make or award, with a public verification link.',
      }}
    />
  );
}
