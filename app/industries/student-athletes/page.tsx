import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import { Trophy, Shirt, Medal, Camera, Users, Star, GraduationCap } from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'trading-cards',
    tag: 'TRACK_01: CUSTOM_TRADING_CARDS',
    title: 'Your Own Trading Card',
    icon: Trophy,
    body: 'Design a custom trading card with your photo, stats, and story. Fans, family, and teammates can collect it, and we make and ship every order.',
    goals: [
      'Give fans something to collect and show off.',
      'Build your name before and during your season.',
      'Create a keepsake from your best moments.',
    ],
    deliverables: [
      'Custom trading card designs.',
      'Print-on-demand production and shipping.',
      'Your own Aisle to share with fans.',
    ],
  },
  {
    id: 'nil-storefront',
    tag: 'TRACK_02: NIL_STOREFRONT',
    title: 'A Storefront for Your Name, Image & Likeness',
    icon: Shirt,
    body: 'Sell merch and cards from your own Aisle with zero inventory. NIL rules vary by state, school, and athletic association, so check with your compliance office, and get parent or guardian consent if you are under 18.',
    goals: [
      'Turn your following into income without buying inventory.',
      'Launch drops around key games and seasons.',
      'Keep your branding consistent across every product.',
    ],
    deliverables: [
      'A branded storefront for your merch and cards.',
      'Print-on-demand manufacturing and fulfillment.',
      'Direct payouts from each sale.',
    ],
  },
  {
    id: 'achievements',
    tag: 'TRACK_03: VERIFIED_ACHIEVEMENTS',
    title: 'A Verified Record of Your Achievements',
    icon: Medal,
    body: 'Titles, records, all-conference honors, and certificates can each get a time-stamped record that coaches, recruiters, and scholarship committees can verify.',
    goals: [
      'Keep a lasting record of every honor you earn.',
      'Share proof of your results with recruiters.',
      'Make sure your accomplishments are credited to you.',
    ],
    deliverables: [
      'Time-stamped records for awards and milestones.',
      'A public verification link for each one.',
      'Optional photos from the moment you earned it.',
    ],
  },
];

export default function StudentAthletesPage() {
  return (
    <IndustryTemplate
      theme="orange"
      breadcrumb="COLLEGE_AND_HIGH_SCHOOL_ATHLETES"
      heroTop="Your name. Your image."
      heroAccent="Your brand."
      heroBody="Custom trading cards, a storefront for your NIL, and a verified record of your achievements, all with zero inventory."
      primaryCta={{ label: 'Create Your Trading Card', href: '/athlete-cards' }}
      secondaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      aisleLine="Your merch, trading cards, and story in one branded storefront, ready to share with fans, teammates, and family."
      preserve={{
        heading: 'Keep the record of every season.',
        body: [
          'Stats pages disappear and old accounts get closed. A time-stamped record documents your titles, honors, and milestones, and credits you for them, even after the season is over.',
        ],
        examples: [
          { icon: Trophy, title: 'Titles & championships', body: 'Document team and individual results with a verifiable date.' },
          { icon: Medal, title: 'Honors & awards', body: 'Keep proof of all-conference picks, scholarships, and recognition.' },
          { icon: Camera, title: 'Highlights & photos', body: 'Preserve the moments behind the accomplishments.' },
          { icon: Users, title: 'Team credits', body: 'Record teammates, coaches, and programs involved.' },
        ],
      }}
      tracksTitle="Student Athlete Pipelines"
      tracksIntro="Build a brand, share your story, and keep the proof of what you earned."
      tracks={tracks}
    />
  );
}
