'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { AccountLink as Link } from '@/components/auth/AccountAccessProvider';
import {
  ArrowRight,
  Palette,
  ShoppingBag,
  TrendingUp,
  Store,
  FolderOpen,
  Network,
  HandCoins,
  GraduationCap,
  Check,
  BookOpen,
  Shield,
  Coins,
  Upload,
  Truck,
  Handshake,
  Heart,
  School,
  Stamp,
  History,
  Link2,
  Award,
  Music,
  Trophy,
  Sparkles,
  Dumbbell,
  Lock,
  EyeOff,
  BadgeCheck,
  Users,
  Briefcase,
} from 'lucide-react';

const paths = [
  {
    id: 'create',
    audience: 'Creator',
    title: 'Create & Sell',
    icon: Palette,
    description:
      'Turn your ideas into products and publish them to your own Aisle—your creator storefront.',
    cta: 'Start Creating',
    href: '/products/creator',
    color: 'text-purple-400',
    background: 'bg-purple-500/10',
    border: 'hover:border-purple-400/60',
    active: 'border-purple-400/60 bg-purple-500/10 text-white',
    heading: 'Your ideas. Your products. Your Aisle.',
    detail:
      'Bring your artwork, designs, or brand. Create products and give shoppers a place to discover and buy your work.',
    benefits: [
      'Create products from your artwork and designs',
      'Publish your collection to your own Aisle',
      'Manage your IP, products, and earnings',
    ],
    links: [
      { label: 'Create a Product', href: '/products/creator', icon: Palette },
      { label: 'Set Up Your Aisle', href: '/aisle-settings', icon: Store },
      { label: 'Manage Your IP', href: '/my-ip', icon: FolderOpen },
    ],
  },
  {
    id: 'shop',
    audience: 'Shopper',
    title: 'Shop',
    icon: ShoppingBag,
    description:
      'Discover original products and buy directly from your favorite creators’ Aisles.',
    cta: 'Explore the Showroom',
    href: '/showroom',
    color: 'text-blue-400',
    background: 'bg-blue-500/10',
    border: 'hover:border-blue-400/60',
    active: 'border-blue-400/60 bg-blue-500/10 text-white',
    heading: 'Find your next favorite creator.',
    detail:
      'An Aisle is a creator’s storefront. Explore their collection, discover the designs behind their products, and buy the work you love.',
    benefits: [
      'Discover creators and their Aisles',
      'Browse original merchandise and products',
      'Explore the IP behind the designs',
    ],
    links: [
      { label: 'Browse the Showroom', href: '/showroom', icon: ShoppingBag },
      { label: 'How Selling Works', href: '/metawork-overview/selling', icon: Store },
    ],
  },
  {
    id: 'invest',
    audience: 'Investor',
    title: 'Invest & Earn',
    icon: TrendingUp,
    description:
      'Explore Revenue Products and the operations, earnings, and participation terms behind them.',
    cta: 'Explore Revenue Products',
    href: '/tokenized-funds',
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
    border: 'hover:border-emerald-400/60',
    active: 'border-emerald-400/60 bg-emerald-500/10 text-white',
    heading: 'Explore the revenue behind the opportunity.',
    detail:
      'Revenue Products connect participation with defined revenue streams. Review the underlying operation, understand the terms, and track available earnings and distributions.',
    benefits: [
      'Explore listed revenue-sharing opportunities',
      'Review operations, fees, and participation terms',
      'Track earnings and available distributions',
    ],
    links: [
      { label: 'Explore Revenue Products', href: '/tokenized-funds', icon: TrendingUp },
      { label: 'Explore Nillion Nodes', href: '/tokenized-funds/nillion', icon: Network },
      { label: 'Claim Distributions', href: '/claim', icon: HandCoins },
    ],
  },
  {
    id: 'business',
    audience: 'Schools / Organizations / Creators',
    title: 'Tokenize',
    icon: Coins,
    description:
      'Authenticate and preserve what matters, from achievements and records to art, and share revenue if you choose.',
    cta: 'Explore Tokenization',
    href: '/metawork-overview/tokenization',
    color: 'text-amber-400',
    background: 'bg-amber-500/10',
    border: 'hover:border-amber-400/60',
    active: 'border-amber-400/60 bg-amber-500/10 text-white',
    heading: 'Prove it. Preserve it. Put it to work.',
    detail:
      'Tokenization creates a lasting, time-stamped record on the blockchain. Use it to authenticate achievements, records, art, and music, and, if you want, to set up how revenue is shared with collaborators and other participants.',
    benefits: [
      'Create a verifiable, time-stamped record of what happened and who was involved',
      'Preserve achievements, records, art, and music',
      'Optionally decide who shares in revenue and how much they receive',
    ],
    links: [
      {
        label: 'Tokenization Overview',
        href: '/metawork-overview/tokenization',
        icon: BookOpen,
      },
      {
        label: 'Minting & Authentication',
        href: '/mint-authentication',
        icon: Shield,
      },
      {
        label: 'Revenue Tokenization',
        href: '/revenue-tokenization',
        icon: Coins,
      },
      {
        label: 'Upload & Tokenize IP',
        href: '/upload-ip',
        icon: Upload,
      },
    ],
  },
] as const;

type PathId = (typeof paths)[number]['id'];

const jumpLabels: Record<PathId, string> = {
  create: 'Sell with MetaWork',
  shop: 'Shop original products',
  invest: 'Explore revenue products',
  business: 'Tokenize your work',
};

const sellingPoints = [
  {
    icon: Store,
    title: 'Your own Aisle',
    body: 'Your own online store with your brand, your designs, and your prices. Share one link and start selling.',
  },
  {
    icon: Truck,
    title: 'We fulfill. No inventory.',
    body: 'Choose from 600+ products. Each one is made after it is ordered and shipped to the buyer. Nothing to buy, store, or ship.',
  },
  {
    icon: Handshake,
    title: 'We help you get on shelves',
    body: 'We work with local stores, boutiques, restaurants, and cafes to carry student, artist, and community products.',
  },
] as const;

const audiences = [
  {
    icon: Palette,
    title: 'Creators & Artists',
    body: 'Turn your art, music, and designs into products with your own Aisle. Preserve your work with a lasting record, and split collaborations easily.',
    cta: 'Start Creating',
    href: '/industries/creators',
    color: 'text-purple-400',
    background: 'bg-purple-500/10',
    border: 'hover:border-purple-400/60',
  },
  {
    icon: Trophy,
    title: 'Athletes',
    body: 'Build your brand with custom trading cards and merch drops, and open up NIL opportunities from your own storefront. No inventory.',
    cta: 'Launch Your Athlete Brand',
    href: '/industries/athletes',
    color: 'text-orange-400',
    background: 'bg-orange-500/10',
    border: 'hover:border-orange-400/60',
  },
  {
    icon: Sparkles,
    title: 'Influencers',
    body: 'Turn your audience into customers with your own merch line. We print and ship every order, so you only focus on content.',
    cta: 'Start Your Merch Line',
    href: '/industries/influencers',
    color: 'text-pink-400',
    background: 'bg-pink-500/10',
    border: 'hover:border-pink-400/60',
  },
  {
    icon: Store,
    title: 'Local Businesses',
    body: 'Shops, cafes, restaurants, and gyms can carry local artists’ products or sell their own branded gear. Nothing to stock, and artists are paid directly from sales.',
    cta: 'Partner with Your Creator Community',
    href: '/industries/local-businesses',
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
    border: 'hover:border-emerald-400/60',
  },
  {
    icon: School,
    title: 'Schools, Clubs & Teams',
    body: 'Year-round fundraising for teams, clubs, and activities, with students running real businesses.',
    cta: 'Fund Your School',
    href: '/industries/education',
    color: 'text-amber-400',
    background: 'bg-amber-500/10',
    border: 'hover:border-amber-400/60',
  },
  {
    icon: Heart,
    title: 'Nonprofits',
    body: 'Branded products that add steady income next to donations. No inventory, no upfront cost.',
    cta: 'Raise More with Products',
    href: '/industries/non-profits',
    color: 'text-rose-400',
    background: 'bg-rose-500/10',
    border: 'hover:border-rose-400/60',
  },
] as const;

const joinBenefits = [
  'Your own Aisle, ready to share',
  '600+ products to put your designs on',
  'Print-on-demand fulfillment with no inventory',
  'Merchandising help to get your products in local stores',
  'Only a $0.25 platform fee to list a product or upload IP',
] as const;

type PathSectionProps = {
  path: (typeof paths)[number];
  eyebrow: string;
  heading: ReactNode;
  body: string;
  bullets: readonly string[];
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  note?: string;
  alt?: boolean;
  children?: ReactNode;
};

function PathSection({
  path, eyebrow, heading, body, bullets, primary, secondary, note, alt, children,
}: PathSectionProps) {
  const Icon = path.icon;

  return (
    <section
      id={path.id}
      aria-labelledby={`${path.id}-heading`}
      className={`scroll-mt-6 border-b border-zinc-800/70 ${alt ? 'bg-zinc-900/20' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className={`rounded-xl p-3 ${path.background} ${path.color}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className={`text-sm font-semibold uppercase tracking-[0.2em] ${path.color}`}>
                {eyebrow}
              </span>
            </div>

            <h2
              id={`${path.id}-heading`}
              className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
            >
              {heading}
            </h2>

            <p className="mt-4 leading-7 text-zinc-400">{body}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={primary.href}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                {primary.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {secondary && (
                <Link
                  href={secondary.href}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-6 py-3 text-sm font-semibold transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  {secondary.label}
                </Link>
              )}
            </div>

            {note && (
              <p className="mt-6 text-xs leading-5 text-zinc-500">{note}</p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <ul className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm leading-6 text-zinc-300"
                >
                  <Check
                    className={`mt-1 h-4 w-4 shrink-0 ${path.color}`}
                    aria-hidden="true"
                  />
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3">
              {path.links.map((link) => {
                const LinkIcon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 transition-colors hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <LinkIcon
                      className={`h-5 w-5 shrink-0 ${path.color}`}
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-sm font-medium">{link.label}</span>
                    <ArrowRight
                      className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}

const moneyCards = [
  {
    id: 'fundraising',
    icon: Heart,
    eyebrow: 'Fundraising Tools',
    title: 'Raise money without a garage full of unsold shirts.',
    body: 'Schools, teams, clubs, and causes design custom products, open an always-on store, and keep the money. We make and ship every order, so there is no inventory and no upfront cost.',
    examples: [
      'A middle school band sells hoodies designed by its own students all year, not just during one fundraiser week.',
      'A youth soccer club gives every player a trading card and a store link to text to family and friends.',
      'An animal shelter sells mugs and tote bags that carry its mission into the community.',
    ],
    bullets: ['Custom products with your logo or mission', 'Open year-round, shared with one link', 'No inventory, no upfront cost, no shipping'],
    ctas: [
      { label: 'Fund Your School', href: '/industries/education' },
      { label: 'Nonprofits', href: '/industries/non-profits' },
    ],
    color: 'text-rose-400',
    background: 'bg-rose-500/10',
    border: 'hover:border-rose-400/60',
  },
  {
    id: 'community-funding',
    icon: HandCoins,
    eyebrow: 'Funding Tools',
    title: 'Tools to raise money from backers, and share the winnings.',
    body: 'Need a bankroll or startup money? Set up a funding pool, collect money from people who believe in you, and share what you earn with them on the terms you set up front.',
    examples: [
      'An advantage poker player opens a bankroll pool. Backers put money in, and when the player wins, the winnings are shared with backers by the agreed split.',
      'Someone opening a pizza shop in their hometown invites neighbors to back the build-out, and backers share in the shop revenue.',
      'An indie game studio funds its next release with fans who share in its sales.',
    ],
    bullets: ['Create a funding pool and set the split before you raise a dollar', 'Collect money from your backers', 'Send each backer their share automatically as money comes in'],
    ctas: [
      { label: 'Set Up Revenue Sharing', href: '/revenue-tokenization' },
      { label: 'See Projects Seeking Backers', href: '/tokenized-funds' },
    ],
    note: 'Backing involves risk. Returns are not guaranteed, and some opportunities may not be available in every location.',
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
    border: 'hover:border-emerald-400/60',
  },
  {
    id: 'business-toolkit',
    icon: Briefcase,
    eyebrow: 'Business Toolkit',
    title: 'Everything an entrepreneur needs to sell, in one place.',
    body: 'Find the products and the art, open your online store, and let us handle the production and shipping. Then manage and grow what you earn.',
    groups: [
      { label: 'Make money', text: 'Source from 600+ products and original art, open your own Aisle, and we make and ship every order.' },
      { label: 'Manage money', text: 'Track sales, earnings, and splits, and send automatic payouts to your team.' },
      { label: 'Invest money', text: 'Back other people\u2019s projects or put earnings into Revenue Products, and track your share of what they earn.' },
    ],
    soon: 'Coming soon: AI prospecting, an email writer, and a simple CRM.',
    bullets: [],
    ctas: [
      { label: 'Get Your Own Aisle', href: '/login' },
      { label: 'Browse the Catalog', href: '/catalog' },
    ],
    color: 'text-blue-400',
    background: 'bg-blue-500/10',
    border: 'hover:border-blue-400/60',
  },
] as const;

function MoneyEngines() {
  return (
    <section
      id="ways-to-earn"
      aria-labelledby="ways-heading"
      className="scroll-mt-6 border-b border-zinc-800/70 bg-zinc-900/20"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            What you can do
          </p>
          <h2
            id="ways-heading"
            className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          >
            Three toolsets for the way you make money.
          </h2>
          <p className="mt-4 leading-7 text-zinc-400">
            Tools to raise money for a cause, tools to fund your next big thing
            with backers who share the upside, and tools to run your whole
            business from one place.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {moneyCards.map((card) => {
            const Icon = card.icon;
            const examples = 'examples' in card ? card.examples : [];
            const groups = 'groups' in card ? card.groups : [];
            const note = 'note' in card ? card.note : undefined;
            const soon = 'soon' in card ? card.soon : undefined;

            return (
              <div
                key={card.id}
                id={card.id}
                className={`flex h-full scroll-mt-6 flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors ${card.border}`}
              >
                <div className="mb-5 flex items-center gap-3">
                  <span className={`rounded-xl p-3 ${card.background} ${card.color}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className={`text-sm font-semibold uppercase tracking-[0.2em] ${card.color}`}>
                    {card.eyebrow}
                  </span>
                </div>

                <h3 className="text-2xl font-bold leading-tight tracking-tight">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">{card.body}</p>

                {examples.length > 0 && (
                  <div className="mt-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Picture this</p>
                    {examples.map((e) => (
                      <p
                        key={e}
                        className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-sm leading-6 text-zinc-300"
                      >
                        {e}
                      </p>
                    ))}
                  </div>
                )}

                {groups.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {groups.map((g) => (
                      <div
                        key={g.label}
                        className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                      >
                        <p className={`text-sm font-semibold ${card.color}`}>{g.label}</p>
                        <p className="mt-1 text-sm leading-6 text-zinc-300">{g.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {card.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2">
                    {card.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-sm leading-6 text-zinc-300">
                        <Check className={`mt-1 h-4 w-4 shrink-0 ${card.color}`} aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                {soon && (
                  <p className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-5 text-amber-300">
                    {soon}
                  </p>
                )}

                <div className="mt-6 flex flex-1 flex-col justify-end gap-3">
                  {card.ctas.map((cta, i) => (
                    <Link
                      key={cta.href}
                      href={cta.href}
                      className={
                        i === 0
                          ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400'
                          : 'inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 text-sm font-semibold transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400'
                      }
                    >
                      {cta.label}
                      {i === 0 && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </Link>
                  ))}
                </div>

                {note && <p className="mt-4 text-xs leading-5 text-zinc-500">{note}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function WelcomePage() {
  const [activePath, setActivePath] = useState<PathId>('create');

  const selectedPath =
    paths.find((path) => path.id === activePath) ?? paths[0];

  const SelectedIcon = selectedPath.icon;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 selection:bg-blue-500/30">

      {/* HERO + CHOOSE YOUR PATH */}
      <section
        aria-labelledby="welcome-heading"
        className="relative overflow-hidden border-b border-zinc-800/70"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-blue-500/5 to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 lg:pt-20">
                    <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Welcome to MetaWork
            </p>

            <h1
              id="welcome-heading"
              className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
            >
              Create. Shop. Invest.
              <span className="block text-zinc-400">
                Build your business.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Sell your creations, discover original products, explore
              revenue-sharing opportunities, or put Web3 tools to work.
            </p>
          </div>

          <div className="mb-5 mt-10 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Choose your path</h2>
            <p className="text-sm text-zinc-500">
              Start anywhere. You don’t have to do it all.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {paths.map((path) => {
              const Icon = path.icon;

              return (
                <a
                  key={path.id}
                  href={`#${path.id}`}
                  className={`group flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${path.border}`}
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className={`rounded-xl p-3 ${path.background} ${path.color}`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="text-xs text-zinc-500">{path.audience}</span>
                  </div>

                  <h3 className="text-xl font-semibold">{path.title}</h3>

                  <p className="mb-6 mt-3 flex-1 text-sm leading-6 text-zinc-400">
                    {path.description}
                  </p>

                  <span
                    className={`flex items-center justify-between gap-2 text-sm font-semibold ${path.color}`}
                  >
                    {jumpLabels[path.id]}
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <MoneyEngines />

      {/* 1. CREATE & SELL */}
      <PathSection
        path={paths[0]}
        eyebrow="Create & Sell"
        heading={
          <>
            Make it. List it.
            <span className="block text-zinc-400">We help you sell it.</span>
          </>
        }
        body="Bring your artwork, designs, or brand. MetaWork gives you the store, the products, and the production, and helps your products reach customers online and in your community."
        bullets={joinBenefits}
        primary={{ label: 'Get Your Own Aisle', href: '/login' }}
        secondary={{ label: 'Create a Product', href: '/products/creator' }}
        note="Planned: shared advertising revenue from traffic to eligible creator Aisles. Not currently available."
      >
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {sellingPoints.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
            >
              <span className="mb-4 inline-flex rounded-xl bg-purple-500/10 p-3 text-purple-400">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{body}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 mt-14 max-w-2xl">
          <h3 className="text-2xl font-bold tracking-tight">
            Who sells with MetaWork
          </h3>
          <p className="mt-2 leading-7 text-zinc-400">
            Pick the program that fits you. Each one comes with its own
            support.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {audiences.map((a) => {
            const Icon = a.icon;

            return (
              <Link
                key={a.title}
                href={a.href}
                className={`group flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${a.border}`}
              >
                <span className={`mb-5 inline-flex w-fit rounded-xl p-3 ${a.background} ${a.color}`}>
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h4 className="text-xl font-semibold">{a.title}</h4>
                <p className="mb-6 mt-3 flex-1 text-sm leading-6 text-zinc-400">
                  {a.body}
                </p>
                <span className={`flex items-center justify-between gap-2 text-sm font-semibold ${a.color}`}>
                  {a.cta}
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </PathSection>

      {/* 2. SHOP */}
      <PathSection
        path={paths[1]}
        alt
        eyebrow="Shop"
        heading="Discover original products. Support the people behind them."
        body="Every Aisle is a storefront run by a creator, student group, club, nonprofit, or local maker. Browse their collections and buy directly from them."
        bullets={[
          'Discover creators and their Aisles',
          'Find original merchandise you won’t see in a chain store',
          'Many Aisles raise money for schools, clubs, and causes',
          'Explore the IP behind the designs',
        ]}
        primary={{ label: 'Explore the Showroom', href: '/showroom' }}
        secondary={{ label: 'How Selling Works', href: '/metawork-overview/selling' }}
      />

      {/* 3. INVEST & EARN */}
      <PathSection
        path={paths[2]}
        eyebrow="Invest & Earn"
        heading="Explore the revenue behind the opportunity."
        body="Revenue Products connect participation with defined revenue streams. Review the underlying operation, understand the terms, and track available earnings and distributions."
        bullets={[
          'Explore listed revenue-sharing opportunities',
          'Review operations, fees, and participation terms',
          'Track earnings and available distributions',
        ]}
        primary={{ label: 'Explore Revenue Products', href: '/tokenized-funds' }}
        secondary={{ label: 'Claim Distributions', href: '/claim' }}
        note="Earnings vary and are not guaranteed. Participation and distribution rights depend on the applicable agreement. Dashboard estimates are not confirmed payouts."
      />

      {/* 4. TOKENIZE */}
      <PathSection
        path={paths[3]}
        alt
        eyebrow="Authenticate & Preserve"
        heading="Prove it. Preserve it. Put it to work."
        body="Tokenizing isn't just about money. It creates a lasting, time-stamped record that proves what happened, when, and who was involved. Use it to authenticate and preserve the things that matter, and share revenue too if you want."
        bullets={[
          'Create a verifiable, time-stamped record on the blockchain',
          'Share a public verification link anyone can check',
          'Preserve achievements, records, art, and music',
          'Optionally decide who shares in revenue and how much',
          'Understand the process before you get started',
        ]}
        primary={{ label: 'Authenticate Something', href: '/mint-authentication' }}
        secondary={{ label: 'Tokenize Revenue', href: '/revenue-tokenization' }}
      >
        <div className="mb-6 mt-14 max-w-2xl">
          <h3 className="text-2xl font-bold tracking-tight">
            What can you preserve?
          </h3>
          <p className="mt-2 leading-7 text-zinc-400">
            Anything where a trustworthy record matters.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              icon: Award,
              title: 'Achievements & ranks',
              body: 'Martial arts belt promotions, certifications, and awards. Keep a definitive record of who earned what rank, and who awarded it.',
            },
            {
              icon: GraduationCap,
              title: 'School records',
              body: 'Report cards, diplomas, transcripts, and certificates that families, colleges, and employers can verify on their own.',
            },
            {
              icon: Palette,
              title: 'Art & public murals',
              body: 'Preserve the story of original artwork and public murals: who made them, when, and where they came from.',
            },
            {
              icon: Music,
              title: 'Music & creative work',
              body: 'Create a lasting record of recordings, compositions, and other original work, with a verifiable date and creator.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
            >
              <span className="mb-4 inline-flex rounded-xl bg-amber-500/10 p-3 text-amber-400">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h4 className="text-lg font-semibold">{title}</h4>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Stamp,
              title: 'Authenticate',
              body: 'Upload a copy, add the details, and mint a tamper-evident record tied to it.',
            },
            {
              icon: History,
              title: 'Preserve',
              body: 'The record carries an immutable timestamp and a unique identifier, so the history stays intact.',
            },
            {
              icon: Link2,
              title: 'Verify',
              body: 'Share a public link so anyone can confirm the record without asking you.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5"
            >
              <Icon className="mt-1 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                <h4 className="font-semibold">{title}</h4>
                <p className="mt-1 text-sm leading-6 text-zinc-400">{body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h4 className="flex items-center gap-2 text-lg font-semibold">
            <Coins className="h-5 w-5 text-amber-400" aria-hidden="true" />
            Want to earn from it too?
          </h4>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Revenue tokenization is optional. If your work earns money, you can
            also set up how that revenue is shared with collaborators and other
            participants.
          </p>
        </div>

        <p className="mt-6 text-xs leading-5 text-zinc-500">
          Authentication records prove origin, timing, and who was involved.
          They do not replace copyright registration, official school or
          organizational records, or legal advice.
        </p>
      </PathSection>

      {/* HOW WILL YOU USE METAWORK (TABS) */}
      <section
        aria-labelledby="walkthrough-heading"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8"
      >
        <div className="mb-7 max-w-2xl">
          <h2
            id="walkthrough-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            How will you use MetaWork?
          </h2>
          <p className="mt-3 leading-7 text-zinc-400">
            Create something and list it for sale. Discover what others
            have made. Explore revenue opportunities. Build the business
            behind it all.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Explore MetaWork paths"
          className="mb-6 grid grid-cols-2 gap-2 lg:grid-cols-4"
        >
          {paths.map((path, index) => {
            const Icon = path.icon;
            const isActive = activePath === path.id;

            return (
              <button
                key={path.id}
                id={`path-tab-${path.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`path-panel-${path.id}`}
                onClick={() => setActivePath(path.id)}
                onKeyDown={(event) => {
                  let nextIndex = index;

                  if (event.key === 'ArrowRight') {
                    nextIndex = (index + 1) % paths.length;
                  } else if (event.key === 'ArrowLeft') {
                    nextIndex = (index - 1 + paths.length) % paths.length;
                  } else if (event.key === 'Home') {
                    nextIndex = 0;
                  } else if (event.key === 'End') {
                    nextIndex = paths.length - 1;
                  } else {
                    return;
                  }

                  event.preventDefault();
                  const nextPath = paths[nextIndex];
                  setActivePath(nextPath.id);
                  document
                    .getElementById(`path-tab-${nextPath.id}`)
                    ?.focus();
                }}
                tabIndex={isActive ? 0 : -1}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  isActive
                    ? path.active
                    : 'border-zinc-800 bg-zinc-900/30 text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {path.title}
              </button>
            );
          })}
        </div>

        <div
          id={`path-panel-${selectedPath.id}`}
          role="tabpanel"
          aria-labelledby={`path-tab-${selectedPath.id}`}
          tabIndex={0}
          className="grid gap-8 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 sm:p-8 lg:grid-cols-2 lg:gap-12"
        >
          <div>
            <SelectedIcon
              className={`mb-5 h-8 w-8 ${selectedPath.color}`}
              aria-hidden="true"
            />

            <h3 className="text-2xl font-bold tracking-tight">
              {selectedPath.heading}
            </h3>

            <p className="mt-4 leading-7 text-zinc-400">
              {selectedPath.detail}
            </p>

            <ul className="mt-6 space-y-3">
              {selectedPath.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 text-sm leading-6 text-zinc-300"
                >
                  <Check
                    className={`mt-1 h-4 w-4 shrink-0 ${selectedPath.color}`}
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center gap-3">
            {selectedPath.links.map((link) => {
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-5 transition-colors hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${selectedPath.color}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-sm font-medium">
                    {link.label}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
			
			{/* DATA & IP PROMISE */}
      <section className="border-t border-zinc-800 bg-zinc-950 px-6 py-20">
        <div className="mx-auto max-w-5xl rounded-3xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-zinc-900/40 p-8 md:p-14">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            Our promise
          </div>

          <h2 className="max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">
            We never sell your data. Not to anyone.
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            That includes AI training companies. Your art, IP, products, and
            ideas are safe with MetaWork, and they stay attributed to you.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: EyeOff,
                title: 'No data sales',
                body: 'We do not sell or rent your information to anyone, and we do not hand your work to AI companies to train their models.',
              },
              {
                icon: Lock,
                title: 'Your work stays yours',
                body: 'Your art, designs, music, and ideas belong to you. Anything you license is licensed by your choice, on your terms.',
              },
              {
                icon: BadgeCheck,
                title: 'Attributed to you on-chain',
                body: 'Authentication records show who created a work and when, so credit stays with you and anyone can verify it.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
              >
                <span className="mb-4 inline-flex rounded-xl bg-amber-500/10 p-3 text-amber-400">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{body}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs leading-5 text-zinc-500">
            We share only what is needed to run your orders, such as with
            payment and fulfillment partners. Read our{' '}
            <Link href="/privacy" className="text-amber-400 underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ACADEMY */}
      <section className="border-y border-zinc-800/70 bg-zinc-900/20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-3">
              <GraduationCap
                className="h-6 w-6 text-blue-400"
                aria-hidden="true"
              />
              <h2 className="text-xl font-semibold">New to all of this?</h2>
            </div>
            <p className="leading-7 text-zinc-400">
              Start with MetaWork Academy. Learn about wallets,
              tokenization, creator commerce, and revenue sharing at
              your own pace.
            </p>
          </div>

          <Link
            href="/academy"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 text-sm font-semibold transition-colors hover:bg-zinc-800"
          >
            Explore the Academy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-zinc-500 sm:px-8 md:flex-row md:items-center md:justify-between">
        <p>MetaWork · Create. Shop. Invest. Build.</p>
        <div className="flex flex-wrap gap-5">
          <Link href="/about-us" className="hover:text-white">
            About
          </Link>
          <Link href="/whitepaper" className="hover:text-white">
            Whitepaper
          </Link>
          <Link href="/login" className="hover:text-white">
            Sign In / Create Account
          </Link>
        </div>
      </footer>
    </div>
  );
}