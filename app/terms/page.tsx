import type { Metadata } from 'next';
import LegalLayout, { type LegalSection } from '@/components/legal-layout';

export const metadata: Metadata = {
  title: 'Terms of Service | MetaWork',
  description: 'The terms for using MetaWork.',
};

const sections: LegalSection[] = [
  {
    title: 'Agreement',
    paragraphs: [
      'These terms are an agreement between you and SECURE MetaWork, LLC (“MetaWork”). By creating an account or using MetaWork, you agree to them and to our Privacy Policy. If you use MetaWork for a school, club, business, or other organization, you confirm you are authorized to do so.',
    ],
  },
  {
    title: 'Accounts',
    bullets: [
      'Provide accurate information and keep your login secure.',
      'You are responsible for activity on your account.',
      'School and district programs may have their own rules about who can participate and how.',
    ],
  },
  {
    title: 'Your content stays yours',
    paragraphs: [
      'You own the art, designs, music, products, and other content you upload. MetaWork does not claim ownership of it. Authentication and attribution records credit you as the creator.',
      'You confirm that you have the right to upload and sell what you submit, and that it does not infringe anyone else’s rights.',
    ],
  },
  {
    title: 'Limited license to MetaWork',
    paragraphs: [
      'You give MetaWork a limited license to host, display, reproduce, print, and ship your content, only as needed to operate the service for you and to carry out the orders, listings, and licenses you choose. This license does not allow us to sell your content, use it for other purposes, or use it to train AI models, and we do not permit others to do so through MetaWork.',
    ],
  },
  {
    title: 'Licensing and the IP Library',
    paragraphs: [
      'You decide whether to license your work to others and on what terms. A license is granted only when you choose to offer it. Fees and revenue shares are shown before you publish.',
    ],
  },
  {
    title: 'Collaboration splits and royalties',
    paragraphs: [
      'You can set percentage splits among collaborators. Splits are based on what the parties agree, so make sure everyone agrees before you publish. Once a split is set up and sales occur, payments are distributed according to it. MetaWork is not responsible for disputes between collaborators.',
    ],
  },
  {
    title: 'Orders, fees, and payouts',
    paragraphs: [
      'Products are made on demand. Product pricing includes the applicable product costs and MetaWork fees, which are shown to you before you publish. Eligible proceeds are generally paid out after delivery, as described in your account or program documentation. Payment processing is provided by Stripe and subject to its terms.',
    ],
  },
  {
    title: 'Authentication records',
    paragraphs: [
      'Authentication and tokenization records document who created or received something and when. They do not replace copyright registration, official school or organizational records, insurance, or legal advice, and they do not guarantee that the underlying file or physical work will be preserved. Records written to a blockchain are public and permanent.',
    ],
  },
  {
    title: 'Acceptable use',
    bullets: [
      'Do not upload content you do not have the right to use.',
      'Do not upload unlawful, hateful, or harmful content, or content that exploits minors.',
      'Do not attempt to disrupt, scrape, or reverse engineer the service.',
      'Do not use MetaWork to commit fraud or misrepresent your identity.',
    ],
  },
  {
    title: 'Schools and student programs',
    paragraphs: [
      'Schools and districts decide how students participate and are responsible for any required consents, including parental consent and permission for student photos. Participation can be shaped by a district agreement, which takes priority over these terms where it conflicts.',
    ],
  },
  {
    title: 'Suspension and termination',
    paragraphs: [
      'You can close your account at any time. We may suspend or end accounts that violate these terms or the law. Records already written to a blockchain remain, and orders already placed will be completed or refunded as appropriate.',
    ],
  },
  {
    title: 'Disclaimers and liability',
    paragraphs: [
      'MetaWork is provided “as is” and “as available.” To the fullest extent permitted by law, MetaWork is not liable for indirect or consequential damages, and its total liability is limited to the amounts you paid MetaWork in the 12 months before the claim. Some places do not allow these limits, so they may not apply to you.',
    ],
  },
  {
    title: 'Governing law',
    paragraphs: [
      'These terms are governed by the laws of the State of [STATE], without regard to conflict-of-law rules. Disputes will be handled in the courts located in [COUNTY, STATE].',
    ],
  },
  {
    title: 'Changes to these terms',
    paragraphs: [
      'We may update these terms. If we make material changes, we will update the date above and notify account holders where appropriate. Continued use means you accept the updated terms.',
    ],
  },
  {
    title: 'Contact us',
    paragraphs: [
      'SECURE MetaWork, LLC. Email: scott.holbrook@metawork.tools.',
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="December 16, 2026"
      intro="The rules for using MetaWork. The short version: your work stays yours, and we only use it to run the service for you."
      sections={sections}
      other={{ label: 'Privacy Policy', href: '/privacy' }}
    />
  );
}