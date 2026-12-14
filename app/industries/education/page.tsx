import { Button } from '@/components/ui/button';
import {
  Terminal, GraduationCap, ArrowRight, ChevronRight, Coins, Users,
  BookOpen, FileCheck, Home, Zap, CheckCircle2, Target, Lightbulb
} from 'lucide-react';
import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Education%20Program%20Inquiry';

type NeedProps = {
  id: string;
  tag: string;
  title: string;
  intro: ReactNode;
  goalsTitle?: string;
  goals: string[];
  deliverablesTitle?: string;
  deliverables: string[];
  icon: ComponentType<{ className?: string }>;
  tone?: 'dark' | 'light';
  children?: ReactNode;
};

function NeedSection({
  id, tag, title, intro, goalsTitle = 'What students learn', goals,
  deliverablesTitle = 'What you get', deliverables, icon: Icon,
  tone = 'dark', children,
}: NeedProps) {
  return (
    <section
      id={id}
      className={`px-8 py-24 border-b border-zinc-800/50 scroll-mt-8 ${
        tone === 'dark' ? 'bg-zinc-950' : 'bg-zinc-900/20'
      }`}
    >
      <div className="max-w-7xl mx-auto relative overflow-hidden border border-zinc-800 bg-zinc-900/30 p-8 md:p-12">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Icon className="w-48 h-48" />
        </div>
        <div className="relative z-10 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1">
            <div className="inline-flex items-center rounded bg-indigo-500/10 px-2 py-1 text-xs font-mono text-indigo-400 mb-4 border border-indigo-500/20">
              {tag}
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-4">{title}</h2>
            <div className="text-sm text-zinc-400 leading-relaxed">{intro}</div>
            {children && <div className="mt-6">{children}</div>}
          </div>
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="flex items-center text-sm font-bold text-white mb-3">
                <Target className="mr-2 h-4 w-4 text-indigo-400" /> {goalsTitle}
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {goals.map((g) => (
                  <li key={g} className="flex items-start">
                    <span className="text-indigo-400 mr-2">-</span> {g}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="flex items-center text-sm font-bold text-white mb-3">
                <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" /> {deliverablesTitle}
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {deliverables.map((d) => (
                  <li key={d} className="flex items-start">
                    <span className="text-emerald-400 mr-2">-</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function EducationPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-indigo-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-24 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10 max-w-4xl">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-indigo-400 transition-colors">INDUSTRIES</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-indigo-400">EDUCATION_MODULE</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Fund your school. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">Teach real business.</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-8 max-w-2xl">
            Students design products, launch online stores, and raise real
            money for clubs, teams, and activities. No inventory, no upfront
            cost, and your school stays in control.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/industries/education/secondary-education">
              <Button size="lg" className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-none font-mono">
                <Terminal className="mr-2 h-4 w-4" /> Start School Fundraising
              </Button>
            </Link>
            <a href={MAILTO}>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono"
              >
                Ask About a Pilot <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* WHAT DO YOU NEED */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              What does your school need?
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Start with the problem you want to solve. Each path works on its
              own, and they work even better together.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                href: '#fundraising',
                icon: Coins,
                title: 'Fundraising',
                body: 'Year-round funding for clubs, teams, and activities.',
              },
              {
                href: '#activities',
                icon: Users,
                title: 'Student activities',
                body: 'Trading cards, spirit wear, and event merchandise for every group.',
              },
              {
                href: '#curriculum',
                icon: BookOpen,
                title: 'Curriculum',
                body: 'Entrepreneurship, marketing, and design with real products.',
              },
              {
                href: '#records',
                icon: FileCheck,
                title: 'Verified records',
                body: 'Report cards, transcripts, diplomas, and certificates anyone can verify.',
              },
              {
                href: '#homeschool',
                icon: Home,
                title: 'Homeschool & ESA',
                body: 'Business projects for families, co-ops, and ESA students.',
              },
              {
                href: '#workshops',
                icon: Zap,
                title: 'Workshops & camps',
                body: 'Short programs for summer camps and youth organizations.',
              },
            ].map(({ href, icon: Icon, title, body }) => (
              <a
                key={title}
                href={href}
                className="group border border-zinc-800 bg-zinc-900/30 p-6 hover:border-indigo-500/40 transition-all"
              >
                <Icon className="h-6 w-6 text-indigo-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-2 flex items-center">
                  {title}
                  <ArrowRight className="ml-2 h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400" />
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FUNDRAISING */}
      <NeedSection
        id="fundraising"
        tag="NEED_01: FUNDRAISING"
        icon={Coins}
        title="Fundraising that doesn't wear everyone out"
        intro={
          <p>
            Car washes and candy sales depend on weather, weekends, and
            volunteers. With MetaWork, student-made products live in an
            always-open online store, and every sale supports the club, team,
            or activity you choose.
          </p>
        }
        goalsTitle="Why schools choose it"
        goals={[
          'Sell all year, not just during a campaign.',
          'Print-on-demand means no inventory, storage, or unsold stock.',
          'Families, alumni, and neighbors can buy from anywhere.',
          'Every sale is tracked by program and campus.',
        ]}
        deliverables={[
          'Branded school or district store.',
          'District-approved designs and pricing.',
          'Proceeds sent to the account your school designates.',
          'Local business partnerships to carry student products.',
        ]}
      >
        <Link href="/industries/education/secondary-education">
          <Button className="h-11 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-none font-mono">
            See the school program <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </NeedSection>

      {/* STUDENT ACTIVITIES */}
      <NeedSection
        id="activities"
        tone="light"
        tag="NEED_02: STUDENT_ACTIVITIES"
        icon={Users}
        title="Something for every team and club"
        intro={
          <p>
            Give every group its own way to raise money and show school
            pride. Start with trading cards for the members of a team or club,
            then add spirit wear and event merchandise.
          </p>
        }
        goalsTitle="Ways to start"
        goals={[
          'Trading cards with a card for every team or club member.',
          'Spirit wear and hoodies for band, robotics, theater, and more.',
          'Event merchandise for dances, homecoming, and showcases.',
          'Student-run product drops managed by club officers.',
        ]}
        deliverables={[
          'Fast-launch templates for new clubs.',
          'Staff approval before anything goes on sale.',
          'Live fundraising progress for each program.',
          'Each group funded by its own sales.',
        ]}
      >
        <Link href="/industries/education/secondary-education#how-it-works">
          <Button
            variant="outline"
            className="h-11 px-6 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono"
          >
            See how it works <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </NeedSection>

      {/* CURRICULUM */}
      <NeedSection
        id="curriculum"
        tag="NEED_03: CURRICULUM"
        icon={BookOpen}
        title="Real-world business, in the classroom"
        intro={
          <p>
            Built for Career and Technical Education (CTE), business, marketing,
            art, and design classes, plus DECA and student leadership programs.
            Students skip theoretical business plans and launch a live product
            line.
          </p>
        }
        goals={[
          'Product design, branding, and storytelling.',
          'Pricing, margins, and basic business math.',
          'Marketing, sales, and customer feedback.',
          'Intellectual property, licensing, and original design.',
        ]}
        deliverablesTitle="What teachers get"
        deliverables={[
          'Standard operating procedures for teachers.',
          'Teacher-approved projects with email-only student accounts.',
          'Administrator dashboard for district-level analytics.',
          'Project-based units that fit a semester.',
        ]}
      />

      {/* VERIFIED RECORDS */}
      <NeedSection
        id="records"
        tone="light"
        tag="NEED_04: VERIFIED_RECORDS"
        icon={FileCheck}
        title="Records anyone can verify"
        intro={
          <>
            <p className="mb-3">
              Report cards, transcripts, diplomas, certificates, and awards can
              be issued as digital documents that are easy to share and hard to
              fake. Colleges, employers, and families can confirm they are real
              in seconds.
            </p>
            <p>
              They complement your official records and don&apos;t replace
              them. The technology runs behind the scenes, so your staff
              don&apos;t need any technical knowledge.
            </p>
          </>
        }
        goalsTitle="What you can issue"
        goals={[
          'Report cards and transcripts.',
          'Diplomas and graduation records.',
          'Honor roll, pathway completion, and awards.',
          'Certificates for projects, workshops, and programs.',
        ]}
        deliverables={[
          'School-issued, tamper-resistant digital documents.',
          'Instant verification for anyone who receives one.',
          'Portable records students keep after they leave.',
          'Less time handling verification requests.',
        ]}
      />

      {/* HOMESCHOOL & ESA */}
      <NeedSection
        id="homeschool"
        tag="NEED_05: HOMESCHOOL_AND_ESA"
        icon={Home}
        title="Homeschool & ESA programs"
        intro={
          <p>
            Made for Empowerment Scholarship Account (ESA) families and
            homeschool co-ops. Parents guide their children through running a
            small business from home, using a secure, monitored dashboard.
          </p>
        }
        goals={[
          'Independent digital design skills.',
          'Practical money and business basics.',
          'Connecting creativity directly to economic value.',
          'Hands-on projects for co-op classes and family learning.',
        ]}
        deliverablesTitle="What families get"
        deliverables={[
          'Parent-educator pacing guides and rubrics.',
          'At-home design and copyright tutorials.',
          'Financial reporting tools for state ESA audits.',
          'Certificates of completion for each project.',
        ]}
      >
        <a href="mailto:scott.holbrook@metawork.tools?subject=Homeschool%20and%20ESA%20Inquiry">
          <Button className="h-11 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-none font-mono">
            Ask about ESA programs <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </a>
      </NeedSection>

      {/* WORKSHOPS */}
      <NeedSection
        id="workshops"
        tone="light"
        tag="NEED_06: WORKSHOPS_AND_CAMPS"
        icon={Zap}
        title="Workshops & bootcamps"
        intro={
          <p>
            High-impact, short programs for summer camps, weekend seminars, and
            youth organizations like Boys &amp; Girls Clubs. A fast start in
            youth entrepreneurship.
          </p>
        }
        goals={[
          'Rapid prototyping and design-to-sale ideation.',
          'Pricing, pitching, and customer feedback.',
          'Quick-cycle iteration based on what sells.',
        ]}
        deliverables={[
          'Compressed 48-hour sprint curriculums.',
          'Pre-loaded blank templates for immediate design.',
          'Digital certificates of completion.',
        ]}
      />

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 border-t border-zinc-800/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <GraduationCap className="w-[800px] h-[800px]" />
        </div>
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            Not sure where to start?
          </h2>
          <p className="text-zinc-400 mb-10 text-lg">
            Most schools begin with fundraising and a small pilot, then add
            curriculum and records over time. Tell us what you need and we will
            help you plan it.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/industries/education/secondary-education">
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-8 bg-white text-black hover:bg-zinc-200 rounded-none font-bold tracking-wide"
              >
                Start School Fundraising
              </Button>
            </Link>
            <a href={MAILTO}>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-14 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono"
              >
                Ask About a Pilot <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}