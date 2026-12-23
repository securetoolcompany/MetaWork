import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import {
  Shirt, Fingerprint, Users, Star, Zap, Sparkles, Package, ShieldCheck,
  BarChart2, Camera, Bell, DollarSign, Stamp, Video, Palette,
} from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'sponsor-merch',
    tag: 'TRACK_01: SPONSOR_MERCH',
    title: 'Your Sponsors on Products. Instantly.',
    icon: Shirt,
    body: 'The brand deal is already signed. Now activate it beyond the post. Place sponsor logos directly onto apparel, mugs, tote bags, and phone cases, and sell them through your Aisle. Each brand gets its own product territory, and sponsors get real-world presence that outlasts any story or reel.',
    goals: [
      'Give sponsors a physical, lasting presence beyond the feed.',
      'Launch limited collab drops with zero inventory risk.',
      'Create a new revenue stream on every brand relationship.',
    ],
    deliverables: [
      'Drag-and-drop designer with sponsor logo zones per product.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Direct payouts from your sales.',
    ],
  },
  {
    id: 'content-records',
    tag: 'TRACK_02: CONTENT_AND_LIKENESS',
    title: 'Keep the Record of What You Created',
    icon: Fingerprint,
    body: 'Your content gets clipped and reposted, and your name and face show up in places you never agreed to. Create a time-stamped record of your photos, video, audio, artwork, and brand identity, so you can show what you made and when. If sponsors want to use your likeness, you decide the terms.',
    goals: [
      'Document ownership of your content and brand.',
      'Show when you published original work.',
      'License your likeness to sponsors on clear, written terms.',
    ],
    deliverables: [
      'Time-stamped authentication records for photos, video, audio, and logos.',
      'A public verification link for each record.',
      'Optional licensing and royalty terms that you set.',
    ],
  },
  {
    id: 'team-splits',
    tag: 'TRACK_03: TEAM_AND_COLLABORATORS',
    title: 'Pay Your Team Automatically',
    icon: Users,
    body: 'Editors, designers, managers, and collaborators all help make the content. Set each person’s share once and every sale pays them automatically, with no spreadsheets or manual payouts.',
    goals: [
      'Pay collaborators fairly and on time.',
      'Credit everyone who helps build the brand.',
      'Keep collab drops simple to run.',
      'Eliminate manual payouts to editors and your production team.',
      'Settle brand deal revenue without waiting on invoices.',
    ],
    deliverables: [
      'Percentage splits for any number of collaborators.',
      'Automatic payouts on each sale.',
      'A record everyone can check.',
    ],
  },
  {
    id: 'fan-community',
    tag: 'TRACK_04: FAN_COMMUNITY',
    title: 'A VIP Community the Algorithm Can’t Throttle',
    icon: Star,
    body: 'Give your most loyal followers a way to stand out: early drops, collab reveals, and VIP pricing on products in your Aisle, in a space you control.',
    goals: [
      'Know who your most loyal fans are.',
      'Reward early supporters.',
      'Reach fans directly, without relying on an algorithm.',
    ],
    deliverables: [
      'Creator Card for VIP fans.',
      'Holder-only drops and pricing.',
      'Your own branded Aisle.',
    ],
  },
  {
    id: 'drops',
    tag: 'TRACK_05: LAUNCH_MOMENTS',
    title: 'Drop Products. Build Moments. Own the Launch.',
    icon: Zap,
    body: 'Turn milestones into products. Celebrate a million subscribers, an anniversary, or a big collab with a limited run your audience can own, without coordinating any logistics.',
    goals: [
      'Monetize milestone moments like 1M subs, anniversaries, and collabs.',
      'Create scarcity and urgency without managing stock.',
      'Make every launch feel like an event.',
    ],
    deliverables: [
      'Limited-run product drops with quantity caps you set.',
      'Global fulfillment with zero inventory and no logistics overhead.',
    ],
  },
];

function Extras() {
  return (
    <>
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 relative overflow-hidden">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-mono mb-8">
            <Zap className="h-3.5 w-3.5" /> REVENUE_ARCHITECTURE
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Your sponsors are partners.<br />
            <span className="text-zinc-400">MetaWork finds the white space between them.</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                Brand deals are great until the exclusivity clauses kick in. You can’t sell coffee if you’re
                signed to a tea brand, or push another clothing line if you’re locked to a fashion label. Your
                sponsorships define your lanes, and half your potential revenue can sit in unclaimed territory.
              </p>
              <p>
                MetaWork’s catalog is broad by design. Your fitness sponsor lives on supplements and your
                apparel sponsor owns the hoodie, but there’s still room for your own water bottle, pet line,
                phone accessories, and art prints. <strong className="text-zinc-200">We find the gaps.</strong>
              </p>
            </div>
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-violet-400">And for the sponsors you already have?</strong> Put their
                logo on exclusive merch and create limited collab products for your audience. It gives them
                reach on physical products fans actually own, beyond a 48-hour Instagram window.
              </p>
              <p>
                Meanwhile, you keep a record of your content, name, and brand identity, so you can show what
                you created and license it on terms you set.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 py-16 bg-zinc-900/10 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">Why sponsors renew early</h2>
            <p className="text-zinc-400 max-w-2xl">
              This isn’t about going around your brand partners. It’s about being the most organized, most
              professional version of yourself that any sponsor has worked with.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shirt, color: 'text-violet-400', label: 'AMPLIFY_01', title: 'Their logos on products your audience actually buys.', body: 'A post disappears in 24 hours. A hoodie sits in a closet for years. Place sponsor logos on physical products and sell them to your audience. Sponsors get lasting presence, and you earn on every sale.' },
              { icon: Package, color: 'text-fuchsia-400', label: 'AMPLIFY_02', title: 'A catalog deep enough that sponsors never conflict.', body: 'Your beauty sponsor lives on skincare sets, your tech sponsor on phone cases and desk accessories, your fashion sponsor on apparel. Each has its own territory, and you have room to grow.' },
              { icon: ShieldCheck, color: 'text-emerald-400', label: 'AMPLIFY_03', title: 'Your name and face stay yours.', body: 'Keep a time-stamped record of your image, content, and brand identity. Sponsors can license them with your explicit permission, through a clear written agreement.' },
            ].map(({ icon: Icon, color, label, title, body }) => (
              <div key={label} className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-violet-500/30 transition-all">
                <div className="inline-flex items-center rounded bg-zinc-800 px-2 py-1 text-xs font-mono text-zinc-400 mb-4 border border-zinc-700">{label}</div>
                <Icon className={`h-6 w-6 ${color} mb-4`} />
                <h3 className="text-lg font-bold mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-mono mb-6 rounded">
            <Star className="h-3 w-3" /> FLAGSHIP_PRODUCT
          </div>
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]">
                The Creator Card.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">Your VIP community.</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed font-light mb-6 text-lg">
                The Creator Card turns your most loyal followers into a VIP community with closer access,
                earlier drops, and exclusive experiences the algorithm can’t throttle.
              </p>
              <p className="text-zinc-400 leading-relaxed font-light">
                Card holders can see your upcoming content, behind-the-scenes clips, collab announcements, and
                exclusive sponsor drops, with VIP pricing on products in your Aisle.
              </p>
            </div>
            <div className="space-y-3">
              {[
                { icon: BarChart2, label: 'Content calendar and milestones, always current' },
                { icon: Users, label: 'VIP fan view: know who your most loyal community is' },
                { icon: Camera, label: 'Exclusive drops: behind-the-scenes, collabs, early access' },
                { icon: Bell, label: 'Sponsor collab reveals: card holders hear first' },
                { icon: DollarSign, label: 'Holder-only merch pricing and limited drops' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3 px-4 py-3 bg-zinc-900/50 border border-zinc-800">
                  <Icon className="h-4 w-4 text-violet-400 shrink-0" />
                  <span className="text-sm text-zinc-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Your next post is your next revenue event.</h2>
        <p className="text-zinc-400 leading-relaxed">
          Set up your Creator Aisle in minutes. Authenticate your content. Get your sponsors on products. Pay your team automatically. Every post, your brand gets stronger.
        </p>
      </div>
    </section>
  );
}

export default function InfluencersPage() {
  return (
    <IndustryTemplate
      theme="purple"
      breadcrumb="INFLUENCERS_AND_CONTENT_CREATORS"
      heroTop="You built the"
      heroAccent="audience."
      heroBody="MetaWork gives you a second engine. Keep every sponsor you have and open new revenue lanes that don’t step on anyone’s toes. Own your content, launch your store, and get paid for your influence on your terms."
      primaryCta={{ label: 'Set Up Your Creator Aisle', href: '/register' }}
      secondaryCta={{ label: 'Authenticate Your Content', href: '/mint-authentication' }}
      heroImage={{ src: '/images/influencer-hero.jpg', alt: 'Content creator influencer' }}
      aisleLine="Your own storefront for merch, collabs, and sponsor products, with one link for your bio."
      preserve={{
        heading: 'Your content, on the record.',
        body: [
          'Content gets clipped, reposted, and reused fast. A time-stamped record of your original work shows what you made and when, which helps when you need to prove it or license it.',
        ],
        examples: [
          { icon: Video, title: 'Videos & clips', body: 'Record your original content when you publish.' },
          { icon: Palette, title: 'Brand identity', body: 'Keep proof of your logo, name, and style.' },
          { icon: Stamp, title: 'Sponsor agreements', body: 'Document collab terms and approved designs.' },
          { icon: Sparkles, title: 'Likeness licensing', body: 'Record when and how your likeness is licensed.' },
        ],
      }}
      tracksTitle="Creator Pipelines"
      tracksIntro="Five ways for working content creators, in any niche or platform, to earn beyond the feed."
      tracks={tracks}
      extra={<Extras />}
      afterSteps={<Closing />}
    />
  );
}
