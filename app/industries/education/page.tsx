import HubTemplate from '@/components/industries/hub-template';
import { GraduationCap, Users } from 'lucide-react';

export default function SchoolsHubPage() {
  return (
    <HubTemplate
      theme="amber"
      breadcrumb="SCHOOLS_AND_CLUBS_HUB"
      heroTop="Fund your school."
      heroAccent="Teach real business."
      heroBody="Students design products, launch online stores, and raise real money for clubs, teams, and activities. No inventory, no upfront cost, and your school stays in control."
      primaryCta={{ label: 'Start School Fundraising', href: '/industries/education/secondary-education' }}
      secondaryCta={{ label: 'Ask About a Pilot', href: 'mailto:scott.holbrook@metawork.tools?subject=Education%20Program%20Inquiry' }}
      aisleLine="A branded school, program, or club store that stays open all year, with every sale supporting the group you choose."
      industriesTitle="Find your program"
      industriesIntro="Start with the one that fits. Both run on the same Aisle, and they work even better together."
      industries={[
        {
          href: '/industries/education/secondary-education',
          title: 'Secondary Education',
          icon: GraduationCap,
          body: 'Middle and high schools turn fundraising into the classroom, with students running real product businesses and districts staying in control.',
          tags: ['CTE_CURRICULUM', 'YEAR_ROUND_FUNDRAISING', 'VERIFIED_RECORDS'],
        },
        {
          href: '/industries/education/clubs-teams',
          title: 'Clubs & Teams',
          icon: Users,
          body: 'Trading cards, spirit wear, and event merch that fund each team, club, camp, and homeschool co-op.',
          tags: ['TRADING_CARDS', 'SPIRIT_WEAR', 'CAMPS'],
        },
      ]}
      preserveLine={{
        heading: 'Records anyone can verify.',
        body: 'Report cards, diplomas, and certificates can have a time-stamped record that families, colleges, and employers can verify. They complement official school records and do not replace them.',
      }}
    />
  );
}
