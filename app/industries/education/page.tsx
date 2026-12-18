import HubTemplate from '@/components/industries/hub-template';
import { GraduationCap, Users, Coins, Lightbulb, FileCheck } from 'lucide-react';

const EDU_MAILTO = 'mailto:scott.holbrook@metawork.tools?subject=Education%20Program%20Inquiry';

const NEEDS = [
  { icon: Coins, title: 'Fund clubs, teams, and activities', body: 'Car washes and candy sales depend on weather, weekends, and volunteers. With MetaWork, student-made products live in an always-open online store, and every sale supports the club, team, or activity you choose.', items: ['Year-round funding for clubs, teams, and activities.', 'Branded school or district store.', 'Local business partnerships to carry student products.', 'Every sale is tracked by program and campus.'] },
  { icon: Users, title: 'Something for every team and club', body: 'Give every group its own way to raise money and show school pride. Start with trading cards for the members of a team or club, then add spirit wear and event merchandise.', items: ['Trading cards with a card for every team or club member.', 'Event merchandise for dances, homecoming, and showcases.', 'Student-run product drops managed by club officers.', 'Each group funded by its own sales.'] },
  { icon: Lightbulb, title: 'Real-world business, in the classroom', body: 'Built for Career and Technical Education (CTE), business, marketing, art, and design classes, plus DECA and student leadership programs. Students skip theoretical business plans and launch a live product line, connecting creativity directly to economic value.', items: ['Entrepreneurship, marketing, and design with real products.', 'Product design, branding, and storytelling.', 'Short programs for summer camps and youth organizations.', 'Business projects for families, co-ops, and ESA students.'] },
  { icon: FileCheck, title: 'Records anyone can verify', body: 'Report cards, transcripts, diplomas, certificates, and awards can be issued as digital documents that are easy to share and hard to fake. Colleges, employers, and families can confirm they are real in seconds. They complement your official records and do not replace them, and your staff do not need any technical knowledge.', items: ['Report cards, transcripts, diplomas, and certificates anyone can verify.', 'Honor roll, pathway completion, and awards.'] },
];

function NeedsSection() {
  return (
    <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-12">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">What does your school need?</h2>
          <p className="text-zinc-400 text-lg leading-relaxed">
            Start with the problem you want to solve. Each path works on its own, and they work even better together.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {NEEDS.map(({ icon: Icon, title, body, items }) => (
            <div key={title} className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all">
              <Icon className="h-5 w-5 text-amber-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-4">{body}</p>
              <ul className="space-y-2 text-xs text-zinc-400">
                {items.map((i) => <li key={i} className="flex items-start"><span className="text-amber-400 mr-2">-</span> {i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 border border-zinc-800 bg-zinc-900/40 p-6 max-w-3xl">
          <p className="text-zinc-400 leading-relaxed mb-4">
            Most schools begin with fundraising and a small pilot, then add curriculum and records over time.
            Tell us what you need and we will help you plan it.
          </p>
          <a href={EDU_MAILTO} className="inline-flex h-12 items-center bg-amber-600 px-8 font-mono text-white hover:bg-amber-700">
            Ask About a Pilot
          </a>
        </div>
      </div>
    </section>
  );
}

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
      extra={<NeedsSection />}
      preserveLine={{
        heading: 'Records anyone can verify.',
        body: 'Report cards, diplomas, and certificates can have a time-stamped record that families, colleges, and employers can verify. They complement official school records and do not replace them.',
      }}
    />
  );
}
