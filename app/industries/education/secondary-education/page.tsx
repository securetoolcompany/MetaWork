import { Button } from '@/components/ui/button';
import {
  Terminal,
  ChevronRight,
  Target,
  AlertTriangle,
  Users,
  GraduationCap,
  Shirt,
  Coins,
  Lightbulb,
  Megaphone,
  Tag,
  TrendingUp,
  Store,
  Handshake,
  Coffee,
  Utensils,
  CalendarDays,
  ShieldCheck,
  Package,
  Palette,
  FileCheck,
  ClipboardCheck,
  Landmark,
  Building2,
  Rocket,
  Truck,
  Star,
  Camera,
  EyeOff,
  BadgeCheck,
  Lock,
} from 'lucide-react';
import Link from 'next/link';

const STEPS = [
  {
    icon: Building2,
    title: 'Your school or district Aisle is set up',
    body: 'We create a branded MetaWork Aisle for your school, program, or district. Choose how students join: a district-provided roster, a program participation code, or staff-managed accounts. Student accounts need only an email address.',
    note: 'MetaWork layers on top of your website, SIS, and gradebook. It replaces none of them.',
  },
  {
    icon: Palette,
    title: 'Students design and price products',
    body: 'Students pick from 500+ products and design with their own artwork, district-approved assets, or the MetaWork IP Library. They set or propose prices and fundraising margins within your program structure.',
    note: 'Entrepreneurship, branding, pricing, and marketing happen on real products.',
  },
  {
    icon: ClipboardCheck,
    title: 'Staff review and approve',
    body: 'Teachers, club sponsors, or administrators review designs and approve products before anything goes on sale. The district authorizes any use of school names, logos, and mascots.',
    note: 'Nothing goes live without approval.',
  },
  {
    icon: Rocket,
    title: 'Launch and promote, year-round',
    body: 'Approved products go live in an always-open Aisle. Students promote it to families, alumni, and neighbors, then track sales activity for their program. Dances, spirit weeks, and events can each have their own product line.',
    note: 'No fundraising windows, no order forms in backpacks.',
  },
  {
    icon: Truck,
    title: 'Orders are printed and shipped on demand',
    body: 'Products are made after a customer orders and shipped directly to the buyer. Online payments are handled by Stripe, and MetaWork never stores card information.',
    note: 'No upfront inventory, storage, or unsold-stock risk.',
  },
  {
    icon: Store,
    title: 'Local businesses carry student products',
    body: 'We help place student-made products in local stores, boutiques, restaurants, and cafes. For bulk or business purchases, MetaWork\u2019s purchasing team handles the transaction through a standard B2B process, including ACH.',
    note: 'Students see their work on real shelves.',
  },
  {
    icon: Landmark,
    title: 'Proceeds go where you decide',
    body: 'After product costs, fees, refunds, and adjustments, eligible proceeds are generally distributed 14 days after delivery. Send them to the district, a student-activity account, or a school, club, team, or program account.',
    note: 'Districts can require that all student-related proceeds go only to district-controlled accounts.',
  },
];

export default function SecondaryEducationPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-amber-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-4 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-amber-500/6 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries/education" className="hover:text-amber-400 transition-colors">
              EDUCATION
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-amber-400">SECONDARY_EDUCATION_MODULE</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Students build real businesses.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              Schools fund what matters.
            </span>
          </h1>

          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-4 max-w-3xl">
            MetaWork gives middle and high schools a year-round fundraising engine
            powered by student innovation. Students learn entrepreneurship,
            marketing, pricing, and sales by creating and selling real products —
            and every sale funds your clubs, teams, and activities.
          </p>

          <p className="text-xl text-zinc-200 leading-relaxed font-semibold mb-8 max-w-3xl">
            Student-made products. Year-round school stores. Local shelves and
            storefronts. No inventory.
            <span className="text-amber-400"> Real skills, real revenue, real community.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a href="mailto:scott.holbrook@metawork.tools?subject=Secondary%20Education%20Pilot%20Inquiry">
              <Button
                size="lg"
                className="h-12 px-8 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-none font-mono shadow-[0_0_20px_rgba(217,119,6,0.25)]"
              >
                <Terminal className="mr-2 h-4 w-4" /> Ask About a Pilot
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-8">
            <AlertTriangle className="h-3.5 w-3.5" />
            SYSTEM_WARNING: FUNDING_GAP_DETECTED
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Car washes and candy sales fund the season. They don&apos;t teach the skills.
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                Every club, team, and activity needs money — uniforms, travel,
                equipment, dances, showcases. The default answer is another
                one-off fundraiser. It works, but it&apos;s fragile. It depends on
                weather, weekends, volunteer bandwidth, and parent tolerance.
              </p>
              <p>
                Meanwhile, your students are already creative, social, and
                entrepreneurial. Most never get to turn that into a real product
                with a real customer.{' '}
                <strong className="text-zinc-200">
                  Fundraising and learning don&apos;t have to be separate things.
                </strong>
              </p>
            </div>
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-amber-400">
                  MetaWork turns fundraising into the classroom.
                </strong>{' '}
                Students design, price, market, and sell products — online,
                at events, and in local businesses — while the proceeds support the
                programs your school chooses.
              </p>
              <p>
                You don&apos;t adopt a new SIS. You don&apos;t rebuild your website.
                You keep running school exactly as you do today —{' '}
                <strong className="text-zinc-200">
                  MetaWork layers sustainable funding and student innovation on top.
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STUDENT ENTREPRENEURS */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              <Lightbulb className="h-3 w-3" />
              STUDENT_INNOVATION: ENTREPRENEUR_TRACK
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Learn entrepreneurship by{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                running a business.
              </span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Students don&apos;t read about business in a textbook. They launch
              real products under your guidance and see real results — orders,
              revenue, and customer feedback. It fits Business, Marketing, Art,
              Design, and Digital Media classes, DECA, and other CTE and student
              leadership programs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Palette,
                title: 'Product design',
                body: 'Students choose from 500+ products and create designs from their own artwork, district-approved assets, or the MetaWork IP Library. They learn branding, design, and collaboration.',
              },
              {
                icon: Tag,
                title: 'Pricing & margins',
                body: 'Students set or propose prices, calculate costs and margins, and see how their decisions change what the club or team earns.',
              },
              {
                icon: Megaphone,
                title: 'Marketing & storytelling',
                body: 'Media, journalism, and business students build a brand, create launch content, and learn how a story drives sales.',
              },
              {
                icon: TrendingUp,
                title: 'Sales & customer outreach',
                body: 'Students promote their Aisle to families, alumni, and local businesses, track sales activity, and learn what sells and why.',
              },
              {
                icon: Users,
                title: 'Leadership & club management',
                body: 'Club officers set goals, manage campaigns, communicate with advisors, and steward the funds they raise.',
              },
              {
                icon: GraduationCap,
                title: 'Reflection & presentation',
                body: 'Ideation, audience research, e-commerce operations, and post-launch reflection fit naturally into project-based learning.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* YEAR-ROUND FUNDRAISING */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-6">
              <CalendarDays className="h-3 w-3" />
              YEAR_ROUND_FUNDRAISING
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Sell all year. Fund everything.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Student-made products live in an always-open online sales page called
              an Aisle. Clubs, teams, and activities each get their own funding
              stream — including dances, spirit weeks, and events.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="border border-zinc-800 bg-zinc-900/40 p-6">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Coins className="h-5 w-5 text-amber-400" /> Fund clubs, teams, and activities
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  A band hoodie supports travel and instruments.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  A robotics shirt supports competition fees and equipment.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  A student-designed event line supports dances, spirit weeks, and general activities.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  The district or program sets pricing and fundraising margins within the approved structure.
                </li>
              </ul>
            </div>

            <div className="border border-zinc-800 bg-zinc-900/40 p-6">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Package className="h-5 w-5 text-amber-400" /> Print-on-demand. Zero inventory risk.
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  Products are produced after a customer orders — no upfront purchases.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  No storage, no unsold stock, no boxes in the front office.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  Families, alumni, and neighbors buy online from anywhere.
                </li>
                <li className="flex items-start">
                  <span className="text-amber-400 mr-2">-</span>
                  Online payments are handled by Stripe. MetaWork never stores card information.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY & LOCAL RETAIL */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              <Handshake className="h-3 w-3" />
              COMMUNITY_CONNECTION
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              From the Classroom to the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                Community.
              </span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              MetaWork connects your school to its community. We help merchandise
              student-made products in local stores, boutiques, restaurants, cafes,
              and more — so students see their work in the real world and local
              businesses show up for their schools.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              {
                icon: Store,
                title: 'Local stores',
                body: 'Student-designed products placed where neighbors already shop.',
              },
              {
                icon: Shirt,
                title: 'Boutiques',
                body: 'Limited drops and curated student collections for local boutiques.',
              },
              {
                icon: Utensils,
                title: 'Restaurants',
                body: 'Branded merch and keepsakes that tie local dining to local schools.',
              },
              {
                icon: Coffee,
                title: 'Cafes',
                body: 'Student art and products on the counter, with proceeds going back to the school.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-400" /> Business-to-business, handled
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                When a local business wants to carry a student-created product line
                or buy in bulk, MetaWork&apos;s purchasing team manages the transaction
                through a traditional B2B process, including ACH or another agreed
                payment method. Students get a real retail experience; schools earn
                from every sale; businesses get products with a story. Community
                partners can also sponsor student product lines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              HOW_IT_WORKS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Running MetaWork in your school,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                step by step.
              </span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              From setup to payout, here is exactly how a school program runs.
            </p>
          </div>

          <div>
            {STEPS.map(({ icon: Icon, title, body, note }, i) => (
              <div key={title} className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="h-10 w-10 rounded-full bg-amber-500 text-black flex items-center justify-center font-bold text-sm font-mono shrink-0">
                    {i + 1}
                  </div>
                  {i < STEPS.length - 1 && <div className="w-px flex-1 bg-zinc-800 mt-3" />}
                </div>
                <div className={`flex-1 ${i < STEPS.length - 1 ? 'pb-14' : ''}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="h-5 w-5 text-amber-400" />
                    <h3 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
                  </div>
                  <p className="text-zinc-400 leading-relaxed mb-4">{body}</p>
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 flex gap-3">
                    <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-300">{note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFIED RECORDS */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-6">
              <FileCheck className="h-3 w-3" />
              VERIFIED_RECORDS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Records anyone can verify.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Report cards, transcripts, diplomas, certificates, and awards can
              be issued with a time-stamped record that is easy to share and hard
              to fake. Colleges, employers, and families can confirm they are real
              in seconds. They complement your official records and don&apos;t
              replace them, and your staff don&apos;t need any technical
              knowledge.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FileCheck, title: 'Report cards & transcripts', body: 'Issue records families and colleges can verify.' },
              { icon: GraduationCap, title: 'Diplomas & graduation', body: 'Portable proof students keep after they leave.' },
              { icon: Star, title: 'Honors & awards', body: 'Honor roll, pathway completion, and program awards.' },
              { icon: Palette, title: 'Student work', body: 'Authenticate original art, music, and projects, including murals and public art.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all">
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISTRICT CONTROL & PRIVACY */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-6">
              <ShieldCheck className="h-3 w-3" />
              DISTRICT_CONTROL_AND_STUDENT_PRIVACY
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              You stay in control. Students stay protected.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              MetaWork is a platform and service provider. Your district decides
              who participates, how it&apos;s supervised, what gets approved, and
              where the money goes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Email-only student accounts',
                body: 'Standard accounts need only an email address. No home address, birth date, phone number, SSN, or payment information. MetaWork does not sell student information or send unsolicited marketing to students.',
              },
              {
                icon: Users,
                title: 'Flexible onboarding',
                body: 'Use a district-provided roster, a program participation code, or staff-managed accounts for a school store, team, club, or event.',
              },
              {
                icon: ClipboardCheck,
                title: 'Approval on everything',
                body: 'Teachers, sponsors, or administrators can review designs and approve products before anything goes on sale. Mascots, logos, and marks are used only with district authorization.',
              },
              {
                icon: Landmark,
                title: 'District-controlled payouts',
                body: 'Proceeds can go to the district, a student-activity account, or a school, club, team, or program account. Districts can require that all student-related proceeds go only to district-controlled accounts.',
              },
              {
                icon: Coins,
                title: 'Clear, documented pricing',
                body: 'You get a written explanation of the pricing and payout model before launch. Eligible proceeds are generally distributed 14 days after delivery.',
              },
              {
                icon: Target,
                title: 'No blockchain required',
                body: 'Districts can use MetaWork for design, storefronts, and fundraising with centralized payouts. Revenue-sharing features are optional.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <Icon className="h-5 w-5 text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-400" /> Platform economics, kept simple
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                You set the price. Your students and program set the price of every
                product and the licensing fee on any artwork they upload, so you
                control what each sale earns. MetaWork charges a $0.25 platform fee
                to list a product or upload IP. The rest of the margin is the
                support you&apos;ve directed to your clubs, teams, and activities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CURRICULUM, TEACHERS, AND RECORDS DETAIL */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <p className="text-zinc-400 text-lg leading-relaxed max-w-3xl mb-12">
            Built for Career and Technical Education (CTE), business, marketing, art, and design
            classes, plus DECA and student leadership programs. Students skip theoretical business
            plans and launch a live product.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Lightbulb,
                title: 'What students learn',
                items: [
                  'Pricing, margins, and basic business math.',
                  'Marketing, sales, and customer feedback.',
                  'Intellectual property, licensing, and original design.',
                ],
              },
              {
                icon: ClipboardCheck,
                title: 'What teachers get',
                items: [
                  'Standard operating procedures for teachers.',
                  'Teacher-approved projects with email-only student accounts.',
                  'Administrator dashboard for district-level analytics.',
                  'Project-based units that fit a semester.',
                ],
              },
              {
                icon: ShieldCheck,
                title: 'What you can issue',
                items: [
                  'Report cards and transcripts.',
                  'Diplomas and graduation records.',
                  'Certificates for projects, workshops, and programs.',
                  'School-issued, tamper-evident digital documents.',
                  'Instant verification for anyone who receives one.',
                  'Portable records students keep after they leave.',
                  'Less time handling verification requests.',
                ],
              },
            ].map(({ icon: Icon, title, items }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-900/40 p-6">
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  <Icon className="h-5 w-5 text-amber-400" /> {title}
                </h3>
                <ul className="space-y-2 text-sm text-zinc-400">
                  {items.map((it) => (
                    <li key={it} className="flex items-start">
                      <span className="text-amber-400 mr-2">-</span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DATA PROMISE */}
      <section className="px-8 py-20 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-8 md:p-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-6">
            <ShieldCheck className="h-3.5 w-3.5" /> OUR_PROMISE
          </div>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">
            We never sell your data. Not to anyone.
          </h2>
          <p className="text-zinc-400 leading-relaxed max-w-3xl mb-8">
            That includes AI training companies. Student art, designs, and ideas
            are safe with MetaWork, and they stay attributed to the students who
            made them.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: EyeOff, title: 'No data sales', body: 'We do not sell or rent student or school information.' },
              { icon: Lock, title: 'Work stays theirs', body: 'Students and schools decide what is licensed.' },
              { icon: BadgeCheck, title: 'Attributed to creators', body: 'Records show who created a work and when.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-950/70 p-5">
                <Icon className="h-5 w-5 text-amber-400 mb-3" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-zinc-500">
            Read our <Link href="/privacy" className="text-amber-400 underline underline-offset-4">privacy policy</Link> and{' '}
            <Link href="/terms" className="text-amber-400 underline underline-offset-4">terms</Link>.
          </p>
        </div>
      </section>

      {/* GET STARTED: TRADING CARDS PILOT */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
            <Star className="h-3 w-3" />
            HOW_TO_GET_STARTED
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-start mb-16">
            {/* Copy */}
            <div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]">
                Start with a trading card<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                  for everyone.
                </span>
              </h2>
              <p className="text-zinc-400 leading-relaxed font-light mb-6 text-lg">
                The easiest first project is trading cards for the members of a
                team or club. Every athlete, musician, performer, and club
                member gets a card. Families, classmates, and alumni collect
                them, and every sale funds the program on the card.
              </p>
              <p className="text-zinc-400 leading-relaxed font-light mb-8">
                Students photograph, design, price, and promote the cards, so
                the first launch is also a real entrepreneurship project.{' '}
                <strong className="text-zinc-200">
                  Begin with one team or club, then add the rest of your
                  programs.
                </strong>
              </p>

              <div className="space-y-3 mb-10">
                {[
                  {
                    icon: Users,
                    label:
                      'A card for every member, with one set per team or club, from varsity to the chess club.',
                  },
                  {
                    icon: Camera,
                    label:
                      'Student photographers, designers, and writers produce the cards as a hands-on project.',
                  },
                  {
                    icon: Coins,
                    label:
                      'Each set funds its own program, so proceeds go straight back to the team or club.',
                  },
                  {
                    icon: ClipboardCheck,
                    label:
                      'Staff approve every card before it goes on sale. The district sets its own policies for student names and photos.',
                  },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 px-4 py-3 bg-zinc-900/50 border border-zinc-800"
                  >
                    <Icon className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="text-sm text-zinc-400">{label}</span>
                  </div>
                ))}
              </div>

              <a href="mailto:scott.holbrook@metawork.tools?subject=Secondary%20Education%20Pilot%20Inquiry">
                <Button
                  size="lg"
                  className="h-12 px-8 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-none font-mono"
                >
                  Launch a Trading Card Pilot
                </Button>
              </a>
            </div>

            {/* Trading Card Mock */}
            <div className="relative mx-auto w-[300px] select-none">
              <div className="absolute -inset-6 bg-amber-500/15 blur-3xl rounded-full pointer-events-none animate-pulse" />
              <div className="relative border-2 border-amber-500/60 bg-gradient-to-b from-zinc-800 to-zinc-950 shadow-[0_0_60px_rgba(217,119,6,0.25)] overflow-hidden">
                <div className="bg-gradient-to-r from-amber-900/80 to-zinc-900 px-4 py-2 flex justify-between items-center border-b border-amber-500/30">
                  <span className="text-[10px] font-mono text-amber-400 tracking-widest">
                    METAWORK /// TEAM_CARD
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500">#07 / 25</span>
                </div>
                <div className="aspect-[4/3] overflow-hidden border-b border-amber-500/30 bg-zinc-900">
                  <img
                    src="https://images.pexels.com/photos/7577174/pexels-photo-7577174.jpeg?auto=compress&cs=tinysrgb&w=800"
                    alt="Band student holding a trumpet"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="px-4 pt-4 pb-3">
                  <p className="text-lg font-black tracking-tight text-white leading-none">
                    JORDAN M.
                  </p>
                  <p className="text-[11px] font-bold text-amber-400 tracking-widest mt-1">
                    RIDGE HIGH · MARCHING BAND
                  </p>
                </div>
                <div className="grid grid-cols-3 border-t border-amber-500/30">
                  {[
                    { label: 'CHAIR', value: '1', color: 'text-amber-400' },
                    { label: 'GRADE', value: '11', color: 'text-emerald-400' },
                    { label: 'SET', value: '1', color: 'text-orange-400' },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center py-3 border-r border-zinc-800 last:border-0"
                    >
                      <span className={`text-xl font-black ${color}`}>{value}</span>
                      <span className="text-[9px] font-mono text-zinc-500 tracking-widest">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="bg-gradient-to-r from-amber-900/40 to-zinc-900/60 px-4 py-2 flex justify-between items-center border-t border-amber-500/20">
                  <span className="text-[9px] font-mono text-amber-500/70 tracking-widest">
                    FUNDS_BAND_PROGRAM
                  </span>
                  <span className="text-[9px] font-mono text-zinc-500">METAWORK</span>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-3xl mb-10">
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">
              Start with one class, club, or chapter.
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              A limited pilot lets you evaluate educational value, student
              privacy, approvals, and payouts before a broader rollout. We
              supply vendor documents on request, including a W-9, certificate
              of insurance, and references.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'One group',
                body: 'A school, classroom, CTE pathway, DECA chapter, club, team, or approved cohort.',
              },
              {
                title: 'Defined roster',
                body: 'A district-provided roster or a district-controlled enrollment process. Every member gets a card.',
              },
              {
                title: 'Staff approvers',
                body: 'Designated administrators and content approvers, with approved product types and branding rules.',
              },
              {
                title: 'Review & learn',
                body: 'Onboarding for educators and students, then a post-pilot review of participation, products, sales, and outcomes.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-amber-500/30 transition-all"
              >
                <h3 className="text-lg font-bold text-white mb-3">{item.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 border-t border-zinc-800/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <GraduationCap className="w-[800px] h-[800px]" />
        </div>
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            Fund your programs. Launch your students.
          </h2>
          <p className="text-zinc-400 mb-10 text-lg">
            Start a year-round student-run business that funds your clubs, teams,
            and dances — and connects your school to the community. No inventory.
            No new SIS. Just more opportunity, more support, and more pride in
            what your students build.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="mailto:scott.holbrook@metawork.tools?subject=Secondary%20Education%20Pilot%20Inquiry">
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