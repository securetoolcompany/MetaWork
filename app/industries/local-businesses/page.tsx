import { Button } from '@/components/ui/button';
import {
  Terminal, ChevronRight, Target, Store, Coffee, Utensils, Shirt,
  Palette, Package, Truck, Handshake, Coins, Heart, ClipboardCheck,
  Users, MapPin, Lightbulb, AlertTriangle
} from 'lucide-react';
import Link from 'next/link';

const MAILTO =
  'mailto:scott.holbrook@metawork.tools?subject=Local%20Business%20Artist%20Partnership%20Inquiry';

const STEPS = [
  {
    icon: Handshake,
    title: 'We connect you with local artists',
    body: 'MetaWork works with artists and student entrepreneurs in your community to bring their original work onto products. You get to know the people behind what you sell.',
    note: 'Every product has a local story you can tell your customers.',
  },
  {
    icon: ClipboardCheck,
    title: 'You pick what fits your shop',
    body: 'Choose from 600+ products across apparel, drinkware, home goods, accessories, and more. We help you select the items that match your space, style, and clientele.',
    note: 'You decide what goes on your shelves. No minimums to guess at.',
  },
  {
    icon: Truck,
    title: 'We fulfill. You never hold inventory.',
    body: 'Products are produced on demand and fulfilled by MetaWork. No upfront purchases, no storage, no unsold stock sitting in the back room.',
    note: 'Zero inventory risk for your business.',
  },
  {
    icon: Coins,
    title: 'Artists get paid directly from sales',
    body: 'When a product sells, the artist is paid directly from that sale. Your business supports local creators with every purchase, not just with a one-time donation.',
    note: 'Real support, tied to real sales.',
  },
];

export default function LocalBusinessesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-amber-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-4 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-amber-500/6 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-amber-400 transition-colors">
              INDUSTRIES
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-amber-400">LOCAL_BUSINESS_MODULE</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Support local artists.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              Sell what your community makes.
            </span>
          </h1>

          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-4 max-w-3xl">
            MetaWork helps boutiques, cafes, restaurants, and local shops carry
            products featuring original work from artists and student
            entrepreneurs in your own community — on over 600 products, with no
            inventory to buy or store.
          </p>

          <p className="text-xl text-zinc-200 leading-relaxed font-semibold mb-8 max-w-3xl">
            You pick the products. We handle the rest.
            <span className="text-amber-400"> Local artists get paid directly from every sale.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a href={MAILTO}>
              <Button
                size="lg"
                className="h-12 px-8 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-none font-mono shadow-[0_0_20px_rgba(217,119,6,0.25)]"
              >
                <Terminal className="mr-2 h-4 w-4" /> Partner With Local Artists
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* THE OPPORTUNITY */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-5xl mx-auto border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-8">
            <AlertTriangle className="h-3.5 w-3.5" />
            SYSTEM_NOTICE: LOCAL_TALENT_UNDERSERVED
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Your community is full of talent. Most of it never reaches a shelf.
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                Local artists and young entrepreneurs have the creativity, but
                producing and selling merchandise means buying inventory,
                finding vendors, and managing fulfillment. Most never get past
                the first order.
              </p>
              <p>
                Local businesses want to support them, but carrying
                consignment goods or placing bulk orders is risky and
                time-consuming.{' '}
                <strong className="text-zinc-200">
                  MetaWork removes that barrier on both sides.
                </strong>
              </p>
            </div>
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-amber-400">
                  MetaWork is the production and fulfillment layer.
                </strong>{' '}
                We put local artists&apos; work on products, handle production
                and shipping, and make sure the artist is paid.
              </p>
              <p>
                You get a unique, locally rooted product line that customers
                can&apos;t find at a chain store —{' '}
                <strong className="text-zinc-200">
                  and a simple, real way to back the creators in your
                  neighborhood.
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY IT WORKS */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              <Heart className="h-3 w-3" />
              WHY_BUSINESSES_PARTNER
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              A great way to support{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                local creators.
              </span>
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              Backing local artists is good for your community and good for your
              brand. MetaWork makes it practical.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Palette,
                title: 'Original, local products',
                body: 'Offer merchandise featuring art made by people in your community. It gives customers a reason to choose you.',
              },
              {
                icon: Package,
                title: '600+ product options',
                body: 'Apparel, drinkware, home goods, accessories, and more. Pick the products that suit your customers.',
              },
              {
                icon: Truck,
                title: 'No inventory, no risk',
                body: 'Everything is produced on demand and fulfilled by MetaWork. Nothing to buy up front, store, or mark down.',
              },
              {
                icon: Coins,
                title: 'Artists paid directly',
                body: 'Artists receive payment directly from sales of their work, so your support reaches them.',
              },
              {
                icon: Users,
                title: 'Support students and entrepreneurs',
                body: 'Carry products from local artists, young creators, and student entrepreneurs building their first businesses.',
              },
              {
                icon: MapPin,
                title: 'A story customers care about',
                body: 'Local art, local makers, local shop. It is an easy story to tell at the counter and online.',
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

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 scroll-mt-8">
        <div className="max-w-4xl mx-auto">
          <div className="max-w-3xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono mb-6 rounded">
              HOW_IT_WORKS
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Simple for you,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                fair for artists.
              </span>
            </h2>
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

      {/* WHO IT'S FOR */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
              Built for businesses that love their community.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              If you want to put local creativity in front of your customers,
              MetaWork fits.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shirt,
                title: 'Boutiques',
                body: 'Curated drops of local art on apparel and accessories that fit your brand.',
              },
              {
                icon: Coffee,
                title: 'Cafes',
                body: 'Mugs, tumblers, totes, and prints by local artists, right by the register.',
              },
              {
                icon: Utensils,
                title: 'Restaurants',
                body: 'Shirts, glassware, and keepsakes that tie your dining room to local talent.',
              },
              {
                icon: Store,
                title: 'Gift & specialty shops',
                body: 'Fresh, original products that stand out from the same catalog every other store carries.',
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
                <Target className="h-4 w-4 text-amber-400" /> Product selection, done with you
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Not sure where to start? We work with you to choose the products
                that fit your store and your clientele, and match them with
                local artists whose work suits your space.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="px-8 py-24 bg-zinc-900/30 border-t border-zinc-800/50 text-center relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <Palette className="w-[800px] h-[800px]" />
        </div>
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold tracking-tight mb-6">
            Put your community&apos;s talent on your shelves.
          </h2>
          <p className="text-zinc-400 mb-10 text-lg">
            No inventory. No risk. Real support for local artists and
            entrepreneurs, and a product line your customers won&apos;t find
            anywhere else.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href={MAILTO}>
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-8 bg-white text-black hover:bg-zinc-200 rounded-none font-bold tracking-wide"
              >
                Partner With Local Artists
              </Button>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}