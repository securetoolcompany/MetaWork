import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import {
  ShoppingBag, FlaskConical, Users, Palette, Fingerprint, Sparkles,
  BarChart2, Camera, DollarSign, Star, Package,
} from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'product-drops',
    tag: 'TRACK_01: PRODUCT_DROPS',
    title: 'Drop Products. Zero Inventory Risk.',
    icon: ShoppingBag,
    body: 'Create products with your brand art, such as packaging designs, logos, formula branding, and branded goods, directly in MetaWork. List them in your Aisle. When a customer orders, we make and ship it. No warehouse, no unsold stock in a garage, and no manufacturing minimums for branded merchandise.',
    goals: [
      'Test demand before committing to a production run.',
      'Launch new products in days, not months.',
      'Sell directly to your community.',
    ],
    deliverables: [
      'Drag-and-drop product designer using your own authenticated art.',
      'Global print-on-demand manufacturing and fulfillment.',
      'Your own branded Aisle.',
    ],
  },
  {
    id: 'formula-ip',
    tag: 'TRACK_02: FORMULA_AND_BRAND_IP',
    title: 'Own Your Brand. License on Your Terms.',
    icon: FlaskConical,
    body: 'Formula notes, scent profiles, packaging designs, brand names, and your likeness can each get a time-stamped record showing you created them first. If another brand wants to license your formula or use your work, you decide the terms, and royalties can be routed to you automatically on each licensed use.',
    goals: [
      'Document your work before it goes public.',
      'Establish a verifiable ownership record.',
      'Stay in control of who licenses your formulas, and on what terms.',
      'License to other brands only when it suits you.',
      'Stop conglomerates from acquiring your IP for pennies.',
    ],
    deliverables: [
      'Time-stamped authentication records.',
      'A public verification link for each one.',
      'Licensing and royalties on your terms, when you choose.',
      'Automated royalty routing on every licensed use.',
    ],
  },
  {
    id: 'collaborators',
    tag: 'TRACK_03: COLLABORATORS_AND_SPLITS',
    title: 'Pay Every Collaborator Automatically',
    icon: Users,
    body: 'Co-formulators, designers, photographers, and creators who help build your brand each have a share. Set it once, and every sale pays them automatically, with no manual payouts and no confusion.',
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
    body: 'Explore optional community support for a new line, with limited-edition rewards and early access for the people who back it. Your community becomes more than customers. Revenue-sharing arrangements involve legal and regulatory requirements, so we’ll work through them with you.',
    goals: [
      'Raise funds for a new line without debt or giving up control.',
      'Turn loyal fans into advocates with a stake in the brand.',
      'Reward early believers with first access.',
    ],
    deliverables: [
      'Optional Revenue Pool setup per product line, where available for your situation.',
      'Limited-edition products for supporters.',
      'A live progress tracker.',
      'Clear reporting on how each supporter’s share is calculated.',
    ],
  },
  {
    id: 'partner-kits',
    tag: 'TRACK_05: PARTNER_COLLABS',
    title: 'Co-Brand Without the Back-and-Forth',
    icon: Package,
    body: 'Drag partner logos onto product packaging and custom kits, and add your own authenticated art to every piece. No back-and-forth with designers and no waiting on proofs. The catalog is deep enough that skincare, fragrance, and lifestyle partners can each get their own product canvas without stepping on each other.',
    goals: [
      'Make brand partners happier with fast, clean placements.',
      'Launch collab kits without losing weeks to design cycles.',
      'Keep partners from conflicting with each other.',
    ],
    deliverables: [
      'Visual drag-and-drop kit builder, no design skills needed.',
      'Partner logo placement with instant live preview.',
      'A deep catalog with a dedicated canvas for each partner.',
      'Production-ready output, printed exactly as you see it.',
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

function ActivityExample() {
  return (
    <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl">
        <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex justify-between">
          <div className="flex gap-2"><div className="h-3 w-3 rounded-full bg-red-500/20" /><div className="h-3 w-3 rounded-full bg-yellow-500/20" /></div>
          <span className="text-[10px] font-mono text-pink-400">/brand/activity (illustrative example)</span>
        </div>
        <div className="p-8 font-mono text-sm space-y-4">
          <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
            <span>LICENSE_PAYMENT:</span><span className="text-rose-400">$4,800.00 (BrandCo licensing deal)</span>
          </div>
          <div className="mt-4 text-xs text-zinc-400 space-y-1 pt-4">
            <p className="text-pink-400 mb-2">SAMPLE_EVENTS</p>
            <p>&gt; Partner logo (GlowBrand Co.) placed on collab kit. No catalog conflict detected.</p>
            <p className="text-fuchsia-400">&gt; Revenue pool settled. Community backers paid their shares.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="px-8 py-20 bg-zinc-950 border-b border-zinc-800/50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">Your next drop is your next revenue event.</h2>
        <p className="text-zinc-400 leading-relaxed">
          Set up your Brand Aisle in minutes. Authenticate your formulas and branding. Pay every collaborator automatically. Every drop, your brand gets stronger.
        </p>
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
      heroBody="You developed the formula. You built the following. You created the demand. Sell branded products with zero inventory, keep a dated record of your formulas and branding, and pay every collaborator automatically. Build a community that buys from you directly."
      primaryCta={{ label: 'Set Up Your Brand Aisle', href: '/register' }}
      secondaryCta={{ label: 'Authenticate Your Brand', href: '/mint-authentication' }}
      heroImage={{ src: '/images/beauty-hero.jpg', alt: 'Beauty founder at work' }}
      aisleLine="Your brand’s own storefront, with your products, your story, and your community in one place."
      preserve={{
        heading: 'You built the brand. Keep the record.',
        body: [
          'Retailers, distributors, and platforms often capture the margin while you carry the risk. A time-stamped record of your formulas, packaging, and branding shows what you created and when, so credit and control stay with you.',
          'The beauty industry has often worked in favor of everyone but the people who create the products. Retailers can take a large share of the margin, distributors can charge slotting fees before a single unit sells, and platforms can monetize your tutorials and reviews while paying you a fraction. A formula you developed over years can end up licensed to a larger company for a one-time payment while the royalties go elsewhere.',
          'Your formulas, packaging, tutorials, and likeness are intellectual property, but today they are often scattered across platforms and agreements that don’t pay you what they’re worth. MetaWork helps you document them, license them on your terms, and route revenue to the people who earned it. Set your splits once, and everyone who built your brand is paid automatically when your brand pays.',
        ],
        examples: [
          { icon: FlaskConical, title: 'Formula notes & scent profiles', body: 'Authenticate your original development work.' },
          { icon: Palette, title: 'Packaging & branding', body: 'Record logos, labels, and packaging art.' },
          { icon: Sparkles, title: 'Tutorials & content', body: 'Document the content that builds your brand.' },
          { icon: Fingerprint, title: 'Name & likeness', body: 'Keep proof of your identity as a founder.' },
        ],
      }}
      tracksTitle="Beauty Pipelines"
      tracksIntro="Five ways for indie founders, from solo formulators to multi-line brands, to grow on their own terms."
      tracks={tracks}
      extra={<BrandCardSection />}
      afterTracks={<ActivityExample />}
      afterSteps={<Closing />}
    />
  );
}
