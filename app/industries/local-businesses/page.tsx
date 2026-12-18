import HubTemplate from '@/components/industries/hub-template';
import {
  Dumbbell, Store, Coffee, Sparkles, Gift, Palette, Package, Truck, Coins,
  Users, MapPin, Shirt, Utensils, Handshake, ClipboardCheck, Lightbulb, Target,
} from 'lucide-react';
import Link from 'next/link';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Local%20Business%20Artist%20Partnership%20Inquiry';

const STEPS = [
  { icon: Handshake, title: 'We connect you with local artists', body: 'MetaWork works with artists and student entrepreneurs in your community to bring their original work onto products. You get to know the people behind what you sell.', note: 'Every product has a local story you can tell your customers.' },
  { icon: ClipboardCheck, title: 'You pick what fits your shop', body: 'Choose from 600+ products across apparel, drinkware, home goods, accessories, and more. We help you select the items that match your space, style, and clientele.', note: 'You decide what goes on your shelves. No minimums to guess at.' },
  { icon: Truck, title: 'We fulfill. You never hold inventory.', body: 'Products are produced on demand and fulfilled by MetaWork. No upfront purchases, no storage, no unsold stock sitting in the back room.', note: 'Zero inventory risk for your business.' },
  { icon: Coins, title: 'Artists get paid directly from sales', body: 'When a product sells, the artist is paid directly from that sale. Your business supports local creators with every purchase, not just with a one-time donation.', note: 'Real support, tied to real sales.' },
];

const WHY = [
  { icon: Palette, title: 'Original, local products', body: 'Offer merchandise featuring art made by people in your community. It gives customers a reason to choose you.' },
  { icon: Package, title: '600+ product options', body: 'Apparel, drinkware, home goods, accessories, and more. Pick the products that suit your customers.' },
  { icon: Truck, title: 'No inventory, no risk', body: 'Everything is produced on demand and fulfilled by MetaWork. Nothing to buy up front, store, or mark down.' },
  { icon: Coins, title: 'Artists paid directly', body: 'Artists receive payment directly from sales of their work, so your support reaches them.' },
  { icon: Users, title: 'Support students and entrepreneurs', body: 'Carry products from local artists, young creators, and student entrepreneurs building their first businesses.' },
  { icon: MapPin, title: 'A story customers care about', body: 'Local art, local makers, local shop. It is an easy story to tell at the counter and online.' },
];

const WHERE = [
  { icon: Shirt, title: 'Boutiques', body: 'Curated drops of local art on apparel and accessories that fit your brand.' },
  { icon: Coffee, title: 'Cafes', body: 'Mugs, tumblers, totes, and prints by local artists, right by the register.' },
  { icon: Utensils, title: 'Restaurants', body: 'Shirts, glassware, and keepsakes that tie your dining room to local talent.' },
  { icon: Store, title: 'Gift & specialty shops', body: 'Fresh, original products that stand out from the same catalog every other store carries.' },
];

function LocalArtistsSection() {
  return (
    <>
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-6 rounded">
              <Palette className="h-3 w-3" /> SUPPORT_LOCAL_ARTISTS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Sell what your community{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">makes.</span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Boutiques, cafes, restaurants, and local shops can carry products featuring original work from
              artists and student entrepreneurs in their own community, with no inventory to buy or store.
              You pick the products. We handle the rest. Local artists get paid directly from every sale.
            </p>
          </div>

          <div className="mb-14 border border-zinc-800 bg-zinc-900/40 p-6 md:p-8 max-w-4xl">
            <h3 className="text-2xl font-bold tracking-tight mb-4">Your community is full of talent. Most of it never reaches a shelf.</h3>
            <p className="text-zinc-400 leading-relaxed mb-4">
              Local artists and young entrepreneurs have the creativity, but producing and selling merchandise
              means buying inventory, finding vendors, and managing fulfillment. Most never get past the first
              order. Local businesses want to support them, but carrying consignment goods or placing bulk
              orders is risky and hard to manage.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              MetaWork removes that barrier on both sides. Artists create, and MetaWork is the production and
              fulfillment layer. You get a locally rooted product line your customers won’t find anywhere else.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
            {WHY.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-emerald-500/30 transition-all">
                <Icon className="h-5 w-5 text-emerald-400 mb-4" />
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <h3 className="text-2xl font-bold tracking-tight mb-6">Built for businesses that love their community</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHERE.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-zinc-800 bg-zinc-900/30 p-6 hover:border-emerald-500/30 transition-all">
                <Icon className="h-5 w-5 text-emerald-400 mb-4" />
                <h4 className="text-lg font-bold text-white mb-3">{title}</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border border-zinc-800 bg-zinc-900/40 p-6">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-400" /> Product selection, done with you
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Not sure where to start? We work with you to choose the products that fit your store and your
              clientele, and match them with local artists whose work suits your space.
            </p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-6 rounded">HOW_IT_WORKS</div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Simple for you,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">fair for artists.</span>
            </h2>
          </div>
          {STEPS.map(({ icon: Icon, title, body, note }, i) => (
            <div key={title} className="flex gap-6 md:gap-10">
              <div className="flex flex-col items-center">
                <div className="h-10 w-10 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold text-sm font-mono shrink-0">{i + 1}</div>
                {i < STEPS.length - 1 && <div className="w-px flex-1 bg-zinc-800 mt-3" />}
              </div>
              <div className={`flex-1 ${i < STEPS.length - 1 ? 'pb-14' : ''}`}>
                <div className="flex items-center gap-3 mb-4">
                  <Icon className="h-5 w-5 text-emerald-400" />
                  <h3 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h3>
                </div>
                <p className="text-zinc-400 leading-relaxed mb-4">{body}</p>
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 flex gap-3">
                  <Lightbulb className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-emerald-300">{note}</p>
                </div>
              </div>
            </div>
          ))}
          <div className="mt-14">
            <h3 className="text-2xl font-bold tracking-tight mb-3">Put your community’s talent on your shelves.</h3>
            <p className="text-zinc-400 leading-relaxed mb-6 max-w-2xl">
              Backing local artists is good for your community and good for your brand, and MetaWork makes it
              practical. No inventory. No risk. Real support for local artists and entrepreneurs, and a product
              line your customers won’t find anywhere else.
            </p>
            <a href={MAILTO} className="inline-flex h-12 items-center bg-emerald-600 px-8 font-mono text-white hover:bg-emerald-700">
              Partner With Local Artists
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export default function LocalBusinessesHubPage() {
  return (
    <HubTemplate
      theme="emerald"
      breadcrumb="LOCAL_BUSINESSES_HUB"
      heroTop="Your shop."
      heroAccent="Your communityâ€™s talent."
      heroBody="Carry products from local artists with nothing to stock, or sell your own branded gear, tickets, and merch. Whatever kind of business you run, MetaWork handles the production and fulfillment."
      primaryCta={{ label: 'Partner With Local Artists', href: MAILTO }}
      secondaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      aisleLine="Your branded storefront for your own merch and for products from the local artists you carry."
      industriesTitle="Find your business"
      industriesIntro="Every business sells differently. Choose yours to see tools and examples built for it."
      industries={[
        { href: '/industries/gyms-fitness', title: 'Gyms & Martial Arts', icon: Dumbbell, body: 'Custom gear for members, plus verified belt promotions and certificates students can show anywhere.', tags: ['GEAR', 'BELTS', 'CERTIFICATES'] },
        { href: '/industries/retailers', title: 'Retailers & Game Stores', icon: Store, body: 'Launch products fast, test demand without buying stock, and offer custom goods your competitors canâ€™t.', tags: ['FLASH_DROPS', 'PLAYMATS', 'AGILE_CATALOG'] },
        { href: '/industries/food-beverage', title: 'Food & Beverage', icon: Coffee, body: 'Branded merch for cafes, breweries, and food trucks, with QR ordering and loyalty programs for your regulars.', tags: ['MERCH', 'LOYALTY', 'COMMUNITY'] },
        { href: '/industries/beauty-personal-care', title: 'Beauty & Personal Care', icon: Sparkles, body: 'Branded goods and merchandise for salons, studios, and personal care brands.', tags: ['BRANDED_GOODS', 'MERCH'] },
        { href: '/industries/gifts-promo', title: 'Gifts & Promo (B2B)', icon: Gift, body: 'Private storefronts for employee kits, events, and corporate gifting, fulfilled through our print-on-demand network.', tags: ['B2B', 'PRIVATE_STOREFRONTS'] },
      ]}
      extra={<LocalArtistsSection />}
      preserveLine={{
        heading: 'Proof behind your brand.',
        body: 'Create a time-stamped record of your logos, designs, and original products, and of the local artists behind them, with a public verification link.',
      }}
    />
  );
}
