import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Coins, Shirt, CalendarDays, Zap, Home, Trophy, Award, Camera, Users } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'fundraising',
    tag: 'TRACK_01: TEAM_AND_CLUB_FUNDRAISING',
    title: 'Fundraising That Doesn’t Wear Everyone Out',
    icon: Coins,
    body: 'Car washes and candy sales depend on weather, weekends, and volunteers. With MetaWork, products live in an always-open store, and every sale supports the club or team you choose.',
    goals: [
      'Sell all year, not just during a campaign.',
      'Print-on-demand means no inventory, storage, or unsold stock.',
      'Families, alumni, and neighbors can buy from anywhere.',
    ],
    deliverables: [
      'A branded store for each team or club.',
      'Staff approval before anything goes on sale.',
      'Live fundraising progress for each program.',
    ],
  },
  {
    id: 'cards-spirit',
    tag: 'TRACK_02: CARDS_AND_SPIRIT_WEAR',
    title: 'Trading Cards & Spirit Wear',
    icon: Shirt,
    body: 'Start with a trading card for every member of a team or club, then add spirit wear and hoodies for band, robotics, theater, and more.',
    goals: [
      'A card for every member, from varsity to the chess club.',
      'Student photographers and designers make the products.',
      'Each set funds its own program.',
    ],
    deliverables: [
      'Fast-launch templates for new clubs.',
      'Custom trading cards and apparel.',
      'The district sets its own policies for student names and photos.',
    ],
  },
  {
    id: 'events',
    tag: 'TRACK_03: EVENTS_AND_ACTIVITIES',
    title: 'Dances, Spirit Weeks & Showcases',
    icon: CalendarDays,
    body: 'Give each event its own product line. A student-designed dance shirt or homecoming keepsake can fund the event it celebrates.',
    goals: [
      'Fund dances, spirit weeks, and showcases from their own sales.',
      'Let student officers run each drop.',
      'Keep the memories on real products.',
    ],
    deliverables: [
      'Event-specific product lines.',
      'Student-run drops managed by club officers.',
      'Proceeds sent to the account your school designates.',
    ],
  },
  {
    id: 'workshops',
    tag: 'TRACK_04: WORKSHOPS_AND_CAMPS',
    title: 'Workshops & Camps',
    icon: Zap,
    body: 'High-impact short programs for summer camps, weekend seminars, and youth organizations like Boys & Girls Clubs. A fast start in youth entrepreneurship.',
    goals: [
      'Rapid prototyping and design-to-sale ideation.',
      'Pricing, pitching, and customer feedback.',
      'Quick-cycle iteration based on what sells.',
    ],
    deliverables: [
      'Compressed 48-hour sprint curriculums.',
      'Pre-loaded blank templates for immediate design.',
      'Digital certificates of completion.',
    ],
  },
  {
    id: 'homeschool',
    tag: 'TRACK_05: HOMESCHOOL_AND_ESA',
    title: 'Homeschool Co-ops & ESA Families',
    icon: Home,
    body: 'Made for Empowerment Scholarship Account (ESA) families and homeschool co-ops. Parents guide their children through running a small business from home, using a secure, monitored dashboard.',
    goals: [
      'Independent digital design skills.',
      'Practical money and business basics.',
      'Hands-on projects for co-op classes and family learning.',
    ],
    deliverables: [
      'Parent-educator pacing guides and rubrics.',
      'At-home design and copyright tutorials.',
      'Financial reporting tools for state ESA audits.',
      'Certificates of completion for each project.',
    ],
  },
];

export default function ClubsTeamsPage() {
  return (
    <IndustryTemplate
      theme="amber"
      breadcrumb="CLUBS_AND_TEAMS"
      heroTop="Every team. Every club."
      heroAccent="Its own funding."
      heroBody="Trading cards, spirit wear, and event merch that fund the programs students care about, all year, with no inventory and staff approval on everything."
      primaryCta={{ label: 'Ask About a Pilot', href: 'mailto:scott.holbrook@metawork.tools?subject=Clubs%20and%20Teams%20Inquiry' }}
      secondaryCta={{ label: 'See Secondary Education', href: '/industries/education/secondary-education' }}
      aisleLine="One branded store for your team or club, open all year, with every sale supporting your program."
      preserve={{
        heading: 'Keep the record of every season.',
        body: [
          'Championships, awards, and milestones fade from memory and get lost with old rosters. A time-stamped record documents who earned what and when, and credits the students and coaches behind it.',
        ],
        examples: [
          { icon: Trophy, title: 'Titles & records', body: 'Document championships, tournament results, and milestones.' },
          { icon: Award, title: 'Awards & certificates', body: 'Issue verifiable awards for achievements and program completion.' },
          { icon: Camera, title: 'Team cards & photos', body: 'Keep a record of each season’s roster and trading cards.' },
          { icon: Users, title: 'Rosters & credits', body: 'Record the students and coaches who made it happen.' },
        ],
      }}
      tracksTitle="Program Pipelines"
      tracksIntro="Pick the programs you want to fund. Each can run on its own, and they work even better together."
      tracks={tracks}
    />
  );
}
