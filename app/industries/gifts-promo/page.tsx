import IndustryTemplate, { type Track } from '@/components/industries/industry-template';
import {
  Briefcase, MonitorSmartphone, Layers, PackageOpen, Zap, Stamp, Fingerprint,
  Palette, Store,
} from 'lucide-react';

const tracks: Track[] = [
  {
    id: 'onboarding',
    tag: 'TRACK_01: EMPLOYEE_ONBOARDING',
    title: 'Employee Onboarding Kits',
    icon: Briefcase,
    body: 'Stop making HR guess hoodie sizes. Create a private, password-protected Aisle where new hires log in, choose their own items and sizes, and we ship straight to them, wherever they work.',
    goals: [
      'Eliminate HR administrative bottlenecks.',
      'Reduce spending on wrong sizes.',
      'Give remote hires the same welcome as everyone else.',
    ],
    deliverables: [
      'Private, branded company Aisles.',
      'Print-on-demand fulfillment, shipped to each person.',
      'No storage and no leftover stock.',
    ],
  },
  {
    id: 'events',
    tag: 'TRACK_02: EVENT_SWAG',
    title: 'Trade Show Merchandising',
    icon: MonitorSmartphone,
    body: 'Instead of hauling heavy bags to an expo, display a QR code at your client’s booth. Attendees scan, pick their size, and the item ships home while your client captures the lead.',
    goals: [
      'Remove freight and logistics costs for events.',
      'Combine physical swag with lead generation.',
    ],
    deliverables: [
      'QR-code powered checkout.',
      'Customer data export for CRM use.',
    ],
  },
  {
    id: 'client-stores',
    tag: 'TRACK_03: CLIENT_STORES',
    title: 'Private Stores for Your Clients',
    icon: Layers,
    body: 'Agencies and promo providers can set up dedicated company stores for enterprise clients, with your branding or theirs. Whether a client orders one branded jacket or a thousand logo mugs, the order is routed for production automatically.',
    goals: [
      'Run complex corporate accounts without a warehouse.',
      'Set your own markup on each product.',
      'Serve clients of any size with the same tools.',
    ],
    deliverables: [
      'White-labeled private Aisles.',
      'Live material costs and precise markup controls, with costs that adjust as volume grows.',
      'Global print-on-demand production and shipping.',
      'Prepaid budgets and vouchers for corporate programs.',
    ],
  },
];

function EndOfMinimums() {
  return (
    <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <PackageOpen className="w-96 h-96" />
      </div>
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="inline-flex items-center rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-mono text-amber-400 uppercase tracking-widest mb-8">
          <Zap className="mr-2 h-3.5 w-3.5" /> The agility advantage
        </div>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              The end of the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">minimum order.</span>
            </h2>
            <p className="text-lg text-zinc-400 leading-relaxed font-light mb-6">
              Traditional promotional products mean weeks of emailed PDF proofs, big minimum order
              quantities, and an HR closet full of the wrong sizes.
            </p>
            <p className="text-lg text-zinc-400 leading-relaxed font-light">
              With MetaWork you drag your corporate logo onto products and see a real-time 3D proof right away. What you see is exactly what gets made.
              With no minimum order, you can send one personalized backpack to a remote worker in London, or
              500 identical event polos to Las Vegas, in a few clicks.
            </p>
          </div>
          <div className="rounded-md border border-zinc-800 bg-zinc-900/50 overflow-hidden shadow-2xl">
            <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex justify-between">
              <div className="flex gap-2"><div className="h-3 w-3 rounded-full bg-red-500/20" /><div className="h-3 w-3 rounded-full bg-yellow-500/20" /></div>
              <span className="text-[10px] font-mono text-amber-400">/b2b/client-procurement</span>
            </div>
            <div className="p-8 font-mono text-sm space-y-4">
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>CLIENT_AISLE:</span><span className="text-zinc-300">SAMPLE_COMPANY_SUMMIT</span>
              </div>
              <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
                <span>INVENTORY_HOLDING_COSTS:</span><span className="text-emerald-400">$0.00</span>
              </div>
              <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded text-xs text-zinc-400">
                <p className="text-amber-400 mb-2">ORDER_LOG &gt;</p>
                <p>&gt; Event package ordered: 50 mugs, 50 polos.</p>
                <p>&gt; Sent to production. Tracking sent to client.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function GiftsPromoPage() {
  return (
    <IndustryTemplate
      theme="amber"
      breadcrumb="GIFTS_AND_PROMO_B2B"
      heroTop="B2B gifts & promo."
      heroAccent="Zero overhead risk."
      heroBody="Build custom promotional products with the drag-and-drop design tools and fulfill orders globally without touching a warehouse. Private storefronts for employee kits, events, and client gifts."
      primaryCta={{ label: 'Start Building', href: '/login' }}
      secondaryCta={{ label: 'Ask About B2B', href: 'mailto:scott.holbrook@metawork.tools?subject=B2B%20Gifts%20and%20Promo%20Inquiry' }}
      aisleLine="A private, branded store for each client or program, with orders shipped straight to recipients."
      preserve={{
        heading: 'Keep the record of your designs.',
        body: [
          'Custom logos, brand kits, and product designs you create for clients are valuable work. A time-stamped record shows who designed what and when, which helps when ownership, approvals, or re-orders come up later.',
        ],
        examples: [
          { icon: Palette, title: 'Brand kits & logos', body: 'Record the designs you build for each client.' },
          { icon: Stamp, title: 'Approved proofs', body: 'Keep a dated record of what was approved.' },
          { icon: Store, title: 'Client stores', body: 'Document the program you set up for each account.' },
          { icon: Fingerprint, title: 'Original artwork', body: 'Authenticate artwork you license to clients.' },
        ],
      }}
      tracksTitle="Enterprise Pipelines"
      tracksIntro="Scalable tools for agencies and promo providers handling corporate accounts of every size."
      tracks={tracks}
      extra={<EndOfMinimums />}
    />
  );
}
