import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Terminal, ShieldCheck, Box, Activity, ChevronRight,
  Gamepad, Paintbrush, Target, CheckCircle2, Fingerprint,
  Landmark, Users, Store, History, Camera, Percent
} from 'lucide-react';
import Link from 'next/link';
import type { ComponentType } from 'react';

type Track = {
  tag: string;
  title: string;
  body: string;
  icon: ComponentType<{ className?: string }>;
  goals: string[];
  deliverables: string[];
};

const TRACKS: Track[] = [
  {
    tag: 'TRACK_01: PUBLIC_ART_AND_MURALS',
    title: 'Muralists & Public Artists',
    icon: Landmark,
    body: 'Murals get painted over, weathered, and torn down. Disasters happen any time. Create a lasting record of your work in all its glory, so the piece, its story, and your name as the artist live on.',
    goals: [
      'Document every mural, sculpture, and installation at its best.',
      'Prove who made it, when, and where it stood.',
      'Keep a record even if the work is damaged or lost.',
    ],
    deliverables: [
      'Secure storage of your photos and files, with a time-stamped record.',
      'Details like title, location, date, and collaborators.',
      'A public verification link to share with the city, clients, and community.',
    ],
  },
  {
    tag: 'TRACK_02: LOCAL_RETAIL',
    title: 'Sell in Local Shops',
    icon: Store,
    body: 'Local stores, boutiques, restaurants, and cafes can carry your products without stocking anything. We make and ship the items, and you get paid directly from sales.',
    goals: [
      'Reach customers in your own community.',
      'Get your work on shelves and walls without buying inventory.',
      'Build a local following for your brand.',
    ],
    deliverables: [
      'Your own Aisle, with merchandising help to reach more customers.',
      'Print-on-demand production and shipping.',
      'Direct payouts to you from each sale.',
    ],
  },
  {
    tag: 'TRACK_03: COLLABORATIONS',
    title: 'Collaborators & Art Teams',
    icon: Users,
    body: 'Duos, studios, and mural crews all face the same question: who gets what? Set the split once, and every sale pays everyone their share automatically. No spreadsheets, no chasing payments.',
    goals: [
      'Agree on percentages up front, in writing.',
      'Pay every collaborator fairly with no manual math.',
      'Credit everyone who contributed to a piece.',
    ],
    deliverables: [
      'Easy percentage splits across any number of collaborators.',
      'Automatic payouts on every sale or license.',
      'A permanent record of who agreed to what.',
    ],
  },
  {
    tag: 'TRACK_04: VISUAL_ARTS',
    title: 'Illustrators & Webtoon Artists',
    icon: Paintbrush,
    body: 'Turn your character designs and comic panels into licensed merch. Let other designers on MetaWork build apparel featuring your art, generating passive royalties while you focus on drawing.',
    goals: [
      'Decouple income from active client commissions.',
      'Stop art theft with a time-stamped proof of origin.',
    ],
    deliverables: [
      'IP Vault for organizing layers and character sheets.',
      'Public licensing catalog integration.',
    ],
  },
  {
    tag: 'TRACK_05: GAME_DEVS',
    title: 'Indie Game Studios',
    icon: Gamepad,
    body: 'Funding a game is hard. Tokenize your concept art and game lore. Fans buy into the IP Pool to fund your development, and you can instantly offer them physical merch of the game characters.',
    goals: [
      'Bootstrap development without a publisher.',
      'Monetize 3D models and lore bibles physically.',
    ],
    deliverables: [
      'Crowdfunding Revenue Pool generation.',
      '3D to 2D product rendering pipeline.',
    ],
  },
];

export default function CreatorsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 selection:bg-purple-500/30">

      {/* HERO */}
      <section className="relative px-8 pt-24 pb-16 max-w-7xl mx-auto w-full border-b border-zinc-800/50">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-purple-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10 max-w-4xl">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-8">
            <Link href="/industries" className="hover:text-purple-400">INDUSTRIES</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-purple-400">CREATORS_AND_ARTISTS_MODULE</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.1] mb-6">
            Create it. Preserve it. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-violet-500">Get paid for it.</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed font-light mb-8 max-w-2xl">
            Keep a lasting record of your work, split collaborations
            fairly, and turn your art into products with zero inventory.
            License it, sell it locally, and earn royalties every time it
            moves.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/login">
              <Button size="lg" className="h-12 px-8 bg-purple-600 hover:bg-purple-700 text-white rounded-none font-mono">
                <Terminal className="mr-2 h-4 w-4" /> Deploy IP Asset
              </Button>
            </Link>
            <Link href="/mint-authentication">
              <Button size="lg" variant="outline" className="h-12 px-8 border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-none font-mono">
                Preserve Your Art <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* PRESERVATION */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10 border border-zinc-800 bg-zinc-900/40 p-10 md:p-16 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono mb-8">
            <History className="h-3.5 w-3.5" />
            PRESERVATION_AND_PROOF
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Your work, in all its glory. Forever on the record.
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                Art is fragile. A mural fades, gets painted over, or comes down
                with the building. A flood, fire, or hard drive failure can wipe
                out years of work in a day. <strong className="text-zinc-200">Disaster can happen at any time.</strong>
              </p>
              <p>
                Tokenizing creates a lasting, time-stamped record of what you
                made: photos, details, location, date, and who was involved. If
                the original is ever lost, the record of your work remains.
              </p>
            </div>

            <div className="space-y-6 text-zinc-400 leading-relaxed font-light">
              <p>
                <strong className="text-purple-400">It also proves it&apos;s yours.</strong>{' '}
                In a world of endless copies, AI imitation, and deep fakes, a
                time-stamped proof of origin shows you were first.
              </p>
              <p>
                Murals, paintings, illustrations, character designs: anything
                you make can be documented, authenticated, and shared with a
                public verification link.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-zinc-800 flex items-center gap-4">
            <Camera className="h-8 w-8 text-purple-500 opacity-50" />
            <Fingerprint className="h-8 w-8 text-blue-500 opacity-50" />
            <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest ml-4">
              &gt; Document it. Authenticate it. Keep it.
            </span>
          </div>

          <p className="mt-6 text-xs leading-5 text-zinc-500">
            A MetaWork record documents and authenticates your work. It does
            not replace insurance, copyright registration, or legal advice.
          </p>
        </div>
      </section>

      {/* CORE CAPABILITIES */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-zinc-950 border-zinc-800 rounded-none border-t-2 border-t-purple-500/50">
            <CardHeader>
              <ShieldCheck className="h-8 w-8 text-purple-400 mb-2" />
              <CardTitle className="font-mono text-lg">Cryptographic Protection</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Your file is hashed to the decentralized IPFS network and minted as an NFT on Algorand. You establish absolute, indisputable proof of ownership over your pixels and ideas.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-950 border-zinc-800 rounded-none border-t-2 border-t-purple-500/50">
            <CardHeader>
              <Percent className="h-8 w-8 text-purple-400 mb-2" />
              <CardTitle className="font-mono text-lg">Easy Collaboration Splits</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Set each collaborator&apos;s percentage once. Every sale pays everyone their share automatically.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-950 border-zinc-800 rounded-none border-t-2 border-t-purple-500/50">
            <CardHeader>
              <Box className="h-8 w-8 text-purple-400 mb-2" />
              <CardTitle className="font-mono text-lg">Zero Inventory Risk</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 leading-relaxed">
                No more screen-printing in your garage. Product designers map your tokenized art onto blanks via MetaManufacturing. We handle production and global shipping. You just provide the IP.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-zinc-950 border-zinc-800 rounded-none border-t-2 border-t-purple-500/50">
            <CardHeader>
              <Activity className="h-8 w-8 text-purple-400 mb-2" />
              <CardTitle className="font-mono text-lg">Algorithmic Royalties</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Set a flat fee or a percentage per use. When a consumer buys a product featuring your art anywhere on the network, the smart contract splits the payment and sends your cut instantly.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* TRACKS */}
      <section className="px-8 py-24 bg-zinc-950 border-b border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Creator Pipelines</h2>
            <p className="text-zinc-400 text-lg leading-relaxed max-w-3xl">
              Workflows for artists, musicians, and studios who want to
              preserve their work, share the rewards, and bridge the gap into
              physical merchandising and licensing.
            </p>
          </div>

          <div className="space-y-12">
            {TRACKS.map(({ tag, title, body, icon: Icon, goals, deliverables }) => (
              <div
                key={tag}
                className="border border-zinc-800 bg-zinc-900/30 p-8 hover:border-purple-500/30 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Icon className="w-48 h-48" />
                </div>
                <div className="relative z-10 grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1">
                    <div className="inline-flex items-center rounded bg-purple-500/10 px-2 py-1 text-xs font-mono text-purple-400 mb-4 border border-purple-500/20">
                      {tag}
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{body}</p>
                  </div>
                  <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-white mb-3">
                        <Target className="mr-2 h-4 w-4 text-purple-400" /> Creator Goals
                      </h4>
                      <ul className="space-y-2 text-xs text-zinc-400">
                        {goals.map((g) => (
                          <li key={g} className="flex items-start">
                            <span className="text-purple-400 mr-2">-</span> {g}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center text-sm font-bold text-white mb-3">
                        <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" /> Platform Deliverables
                      </h4>
                      <ul className="space-y-2 text-xs text-zinc-400">
                        {deliverables.map((d) => (
                          <li key={d} className="flex items-start">
                            <span className="text-emerald-400 mr-2">-</span> {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VAULT MOCK */}
      <section className="px-8 py-24 bg-zinc-900/20 border-b border-zinc-800/50">
        <div className="max-w-4xl mx-auto rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl">
          <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-800 flex justify-between">
            <div className="flex gap-2"><div className="h-3 w-3 rounded-full bg-red-500/20" /><div className="h-3 w-3 rounded-full bg-yellow-500/20" /></div>
            <span className="text-[10px] font-mono text-purple-400">/vault/ip-management</span>
          </div>
          <div className="p-8 font-mono text-sm space-y-4">
            <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
              <span>WORK:</span><span className="text-zinc-300">&quot;RIVERFRONT MURAL&quot; (PUBLIC ART)</span>
            </div>
            <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
              <span>RECORD:</span><span className="text-emerald-400">PHOTOS + DETAILS PRESERVED &amp; TIME-STAMPED</span>
            </div>
            <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
              <span>COLLABORATOR_SPLIT:</span><span className="text-purple-400">50% / 30% / 20%</span>
            </div>
            <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
              <span>LICENSE_FEE_CONFIG:</span><span className="text-purple-400">$2.50 PER_SALE</span>
            </div>
            <div className="flex justify-between text-zinc-500 border-b border-zinc-800 pb-2">
              <span>ACTIVE_NETWORK_DEPLOYMENTS:</span><span className="text-zinc-300">47 PRODUCTS</span>
            </div>
            <div className="mt-4 text-xs text-zinc-400 space-y-1 pt-4">
              <p className="text-purple-400 mb-2">SYSTEM_EVENT &gt; SALE EXECUTED</p>
              <p>&gt; Consumer purchased a print through a local shop&apos;s Aisle.</p>
              <p className="text-emerald-400">&gt; $2.50 royalty split automatically across 3 collaborators.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}