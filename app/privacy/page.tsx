import type { Metadata } from 'next';
import LegalLayout, { type LegalSection } from '@/components/legal-layout';

export const metadata: Metadata = {
  title: 'Privacy Policy | MetaWork',
  description:
    'MetaWork does not sell your data to anyone, including AI training companies.',
};

const sections: LegalSection[] = [
  {
    title: 'Our promise',
    paragraphs: [
      'We do not sell your data to anyone. We do not rent it, trade it, or hand it to AI training companies. We do not use your art, IP, designs, products, or ideas to train AI models, and we do not allow others to do so through MetaWork.',
    ],
  },
  {
    title: 'Information we collect',
    bullets: [
      'Account information, such as your email address and the details you add to your profile or Aisle.',
      'Content you upload, such as artwork, designs, photos, documents, and product details.',
      'Order and shipping information needed to make and deliver products.',
      'Wallet addresses, if you use payouts, revenue pools, or on-chain records.',
      'Basic technical information, such as device, browser, and log data, used to keep the service secure and working.',
    ],
    paragraphs: [
      'We do not store customer payment-card numbers. Card payments are handled by Stripe.',
    ],
  },
  {
    title: 'How we use information',
    bullets: [
      'To run your account, Aisle, and orders.',
      'To produce and ship products.',
      'To pay creators, collaborators, and other recipients.',
      'To create and display the authentication and attribution records you request.',
      'To keep the platform secure, prevent fraud, and meet legal obligations.',
      'To send account and order messages. We do not send unsolicited marketing to students.',
    ],
  },
  {
    title: 'What we never do',
    bullets: [
      'We never sell your personal information.',
      'We never sell, license, or share your content or data for AI training.',
      'We never use your work to build products for others without your permission.',
    ],
  },
  {
    title: 'Who we share information with',
    paragraphs: [
      'We share only what is needed to run the service, and only with providers who act on our behalf.',
    ],
    bullets: [
      'Payment processing, currently Stripe.',
      'Print and fulfillment partners who make and ship your orders.',
      'Hosting, storage, and infrastructure providers.',
      'Authorities, when the law requires it.',
    ],
  },
  {
    title: 'Public and on-chain records',
    paragraphs: [
      'Authentication and attribution records are created on a public blockchain, and files may be stored on decentralized storage. Information placed there, such as a timestamp, a unique identifier, and the details you choose to include, can be viewed publicly and cannot be edited or deleted. Do not include personal information in a record that you do not want to be public.',
    ],
  },
  {
    title: 'Student and school accounts',
    paragraphs: [
      'For standard student accounts, MetaWork requires only an email address. We do not require a home address, date of birth, phone number, or payment information to create a student account. We do not sell student information to third parties. Schools and districts decide how students participate, and they may have their own privacy requirements. Photos of students, for example in a belt promotion or award record, are optional and added only with the student’s permission, or a parent or guardian’s permission for minors.',
    ],
  },
  {
    title: 'Retention and deletion',
    paragraphs: [
      'We keep your information while your account is active and as needed to meet legal, tax, and security obligations. You can ask us to delete your account and associated off-chain data. Records already written to a blockchain cannot be removed, but we will remove the links and details we control.',
    ],
  },
  {
    title: 'Security',
    paragraphs: [
      'We use reasonable technical and organizational measures to protect your information. No system is perfectly secure, so we cannot guarantee absolute security.',
    ],
  },
  {
    title: 'Your choices and rights',
    paragraphs: [
      'You can ask to access, correct, export, or delete your personal information, and you can close your account at any time. Contact us using the details below. Depending on where you live, you may have additional rights under local law.',
    ],
  },
  {
    title: 'Changes to this policy',
    paragraphs: [
      'If we make material changes, we will update the date above and notify account holders where appropriate. We will not change our no-sale and no-AI-training commitments to your detriment without your consent.',
    ],
  },
  {
    title: 'Contact us',
    paragraphs: [
      'SECURE MetaWork, LLC. Email: scott.holbrook@metawork.tools.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 16, 2026"
      intro="Your art, IP, products, and ideas are safe with MetaWork. We do not sell your data to anyone, especially not AI training companies."
      sections={sections}
      other={{ label: 'Terms of Service', href: '/terms' }}
    />
  );
}