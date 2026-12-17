import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import {
  ShoppingBag, FlaskConical, Users, Palette, Fingerprint, Sparkles, Stamp,
  BarChart2, Camera, DollarSign, Star, History,
} from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'product-drops',
    tag: 'TRACK_01: PRODUCT_DROPS',
    title: 'Drop Products. Zero Inventory Risk.',
    icon: ShoppingBag,
    body: 'Create products with your brand art, such as packaging designs, logos, and branded goods, directly in MetaWork. List them in your Aisle. When a customer orders, we make and ship it. No warehouse, no unsold stock in a garage, and no manufacturing minimums for branded merchandise.',
    goals: [
      'Test demand before committing to a production run.',
      'Launch new branded products in days, not months.',
      'Sell directly to your community.',
    ],
    deliverables: [
      'Drag-and-drop product designer.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Your own branded Aisle.',
    ],
  },
  {
    id: 'formula-ip',
    tag: 'TRACK_02: FORMULA_AND_BRAND_IP',
    title: 'Own Your Brand. License on Your Terms.',
    icon: FlaskConical,
    body: 'Formula notes, scent profiles, packaging designs, brand names, and your likeness can each get a time-stamped record showing you created them first. If you choose to license any of it, you decide the terms.',
    goals: [
      'Document your work before it goes public.',
      'Establish a verifiable ownership record.',
      'License to other brands only when it suits you.',
    ],
    deliverables: [
      'Time-stamped authentication records.',
      'A public verification link for each one.',
      'Licensing and royalties on your terms, when you choose.',
    ],
  },
  {
    id: 'collaborators',
    tag: 'TRACK_03: COLLABORATORS_AND_SPLITS',
    title: 'Pay Every Collaborator Automatically',
    icon: Users,
    body: 'Co-formulators, designers, photographers, and creators who help build your brand each have a share. Set it once, and every sale pays them automatically.',
    goals: [
      'Eliminate awkward manual payouts.',
      'Credit everyone who built the brand.',
      'Skip the spreadsheets.',
    ],
    deliverables: [
      'Percentage splits for any number of collaborators.',
      'Automatic payouts on every sale.',
      'A record everyone can check.',
    ],
  },
  {
    id: 'community-funding',
    tag: 'TRACK_04: COMMUNITY_FUNDING',
    title: 'Fund Your Next Drop with Your Community',
    icon: Palette,
    body: 'Explore optional community support for a new line, with limited-edition rewards and early access for the people who back it. Revenue-sharing arrangements involve legal and regulatory requirements, so we’ll work through them with you.',
    goals: [
      'Raise funds for a new line without giving up control.',
      'Turn loyal fans into advocates.',
      'Reward early believers with first access.',
    ],
    deliverables: [
      'Optional Revenue Pool setup, where available for your situation.',
      'Limited-edition products for supporters.',
      'A live progress tracker.',
    ],
  },
];

function BrandCardSection() {
  return (
    <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-mono mb-6 rounded">
          <Star className="h-3 w-3" /> FLAGSHIP_PRODUCT
        </div>
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]">
              The Brand Card.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-fuchsia-500">
                Your community, closer.
              </span>
            </h2>
            <p className="text-zinc-400 leading-relaxed font-light mb-6 text-lg">
              The Brand Card is a loyalty and fan-engagement tool for indie beauty founders. It’s not a punch
              card. It’s a living pass that grows with your product line and your community.
            </p>
            <p className="text-zinc-400 leading-relaxed font-light">
              Community members who hold your Brand Card get early access to new drops, behind-the-scenes
              formula development content, founder Q&amp;As, and limited-edition products. Launch a new line and
              card holders get first access, before anyone else.
            </p>
          </div>
          <div className="space-y-3">
            {[
              { icon: BarChart2, label: 'Product catalog, drop schedule, and sales snapshot, always current' },
              { icon: Users, label: 'Community view: see who holds your card' },
              { icon: Camera, label: 'Exclusive drops: behind-the-scenes, founder sessions, early looks' },
              { icon: DollarSign, label: 'Holder-only product unlocks and early-access windows' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3 bg-zinc-900/50 border border-zinc-800">
                <Icon className="h-4 w-4 text-pink-400 shrink-0" />
                <span className="text-sm text-zinc-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function BeautyPersonalCarePage() {
  return (
    <IndustryTemplate
      theme="pink"
      breadcrumb="BEAUTY_AND_PERSONAL_CARE"
      heroTop="Your formula."
      heroAccent="Your empire."
      heroBody="Sell branded products with zero inventory, keep a dated record of your formulas and branding, and pay every collaborator automatically. Build a community that buys from you directly."
      primaryCta={{ label: 'Set Up Your Brand Aisle', href: '/register' }}
      secondaryCta={{ label: 'Authenticate Your Brand', href: '/mint-authentication' }}
      heroImage={{ src: '/images/beauty-hero.jpg', alt: 'Beauty founder at work' }}
      aisleLine="Your brand’s own storefront, with your products, your story, and your community in one place."
      preserve={{
        heading: 'You built the brand. Keep the record.',
        body: [
          'Retailers, distributors, and platforms often capture the margin while you carry the risk. A time-stamped record of your formulas, packaging, and branding shows what you created and when, so credit and control stay with you.',
        ],
        examples: [
          { icon: FlaskConical, title: 'Formula notes & scent profiles', body: 'Authenticate your original development work.' },
          { icon: Palette, title: 'Packaging & branding', body: 'Record logos, labels, and packaging art.' },
          { icon: Sparkles, title: 'Tutorials & content', body: 'Document the content that builds your brand.' },
          { icon: Fingerprint, title: 'Name & likeness', body: 'Keep proof of your identity as a founder.' },
        ],
      }}
      tracksTitle="Beauty Pipelines"
      tracksIntro="Four ways for indie founders, from solo formulators to multi-line brands, to grow on their own terms."
      tracks={tracks}
      extra={<BrandCardSection />}
    />
  );
}
