import HubTemplate from '@/components/industries/hub-template';
import {
  Landmark, Music, Paintbrush, Camera, Gamepad,
} from 'lucide-react';

export default function CreatorsHubPage() {
  return (
    <HubTemplate
      theme="purple"
      breadcrumb="CREATORS_AND_ARTISTS_HUB"
      heroTop="Create it. Preserve it."
      heroAccent="Get paid for it."
      heroBody="Whatever you make, keep a lasting record of it, split collaborations fairly, and turn it into products with zero inventory. Whether you want to preserve your work, share the rewards, or bridge the gap into physical merchandising and licensing, pick your craft below."
      primaryCta={{ label: 'Set Up Your Aisle', href: '/login' }}
      secondaryCta={{ label: 'Preserve Your Work', href: '/mint-authentication' }}
      aisleLine="Your art, music, and products in one branded storefront, ready to share with fans, shops, and clients."
      industriesTitle="Find your craft"
      industriesIntro="Every creator works differently. Choose the one that fits you to see tools, examples, and next steps made for your craft."
      industries={[
        {
          href: '/industries/muralists',
          title: 'Muralists & Public Artists',
          icon: Landmark,
          body: 'Document murals and public art so the piece, its story, and your name live on, even if the wall doesn’t.',
          tags: ['PRESERVATION', 'LOCAL_SHOPS'],
        },
        {
          href: '/industries/musicians',
          title: 'Musicians',
          icon: Music,
          body: 'Drop merch with every release, authenticate your tracks, and pay your band and team automatically.',
          tags: ['MERCH_DROPS', 'AUTHENTICATION', 'SPLITS'],
        },
        {
          href: '/industries/illustrators',
          title: 'Illustrators & Webtoon Artists',
          icon: Paintbrush,
          body: 'Turn characters and comic panels into licensed merch with proof of origin for every design.',
          tags: ['LICENSING', 'ROYALTIES'],
        },
        {
          href: '/industries/photographers',
          title: 'Photographers',
          icon: Camera,
          body: 'Sell prints and products, and keep a time-stamped record of your original work.',
          tags: ['PRINTS', 'PROOF_OF_ORIGIN'],
        },
        {
          href: '/industries/game-studios',
          title: 'Indie Game Studios',
          icon: Gamepad,
          body: 'Fund development with fan support and turn your characters and lore into physical merch.',
          tags: ['CROWDFUNDING', 'CHARACTER_MERCH'],
        },
      ]}
      preserveLine={{
        heading: 'Your work, in all its glory. Forever on the record.',
        body: 'Create a lasting, time-stamped record of what you make, with a public verification link.',
      }}
    />
  );
}