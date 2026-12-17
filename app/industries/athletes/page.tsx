import HubTemplate from '@/components/industries/hub-template';
import { Swords, Mountain, GraduationCap, Megaphone } from 'lucide-react';

export default function AthletesHubPage() {
  return (
    <HubTemplate
      theme="orange"
      breadcrumb="ATHLETES_HUB"
      heroTop="Your talent."
      heroAccent="Your brand."
      heroBody="Sell merch with zero inventory, launch custom trading cards, and keep a verified record of your career. Whatever your sport, build a brand that pays you between competitions."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Create Trading Cards', href: '/athlete-cards' }}
      aisleLine="Your merch, trading cards, and story in one branded storefront, ready to share with fans and sponsors."
      industriesTitle="Find your sport"
      industriesIntro="Every athlete competes differently. Choose the one that fits you to see tools, examples, and next steps made for your path."
      industries={[
        {
          href: '/industries/fighters',
          title: 'Fighters',
          icon: Swords,
          body: 'Merch, fight kits, fighter cards, and a verified record of your highlights, all built around fight week.',
          tags: ['MERCH', 'FIGHT_KITS', 'FIGHTER_CARDS'],
        },
        {
          href: '/industries/extreme-athletes',
          title: 'Extreme Athletes',
          icon: Mountain,
          body: 'Put sponsor logos on products in minutes, protect your footage, and give fans a closer look at your season.',
          tags: ['SPONSOR_MERCH', 'FOOTAGE', 'ATHLETE_CARDS'],
        },
        {
          href: '/industries/student-athletes',
          title: 'College & High School Athletes',
          icon: GraduationCap,
          body: 'Custom trading cards, NIL-ready storefronts, and a verified record of your achievements.',
          tags: ['TRADING_CARDS', 'NIL', 'ACHIEVEMENTS'],
        },
        {
          href: '/industries/promotions',
          title: 'Promotions & Event Organizers',
          icon: Megaphone,
          body: 'Event cards, ticket bundles, fighter merch, and sponsor visibility that keep earning after the final bell.',
          tags: ['EVENT_CARDS', 'TICKET_BUNDLES', 'SPONSORS'],
        },
      ]}
      preserveLine={{
        heading: 'Your career, on the record.',
        body: 'Create a time-stamped record of your results, highlights, and titles, with a public link anyone can verify.',
      }}
    />
  );
}
