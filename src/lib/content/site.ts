export const SITE = {
  name: 'Krosk Partners Limited',
  shortName: 'Krosk Partners',
  legalName: 'Krosk Partners Limited',
  tagline: 'Inter-Dealer Broker · FMDQ Associate Member',
  description:
    'Krosk Partners Limited is an FMDQ Associate Member Inter-Dealer Broker in Lagos, providing confidential two-way price discovery and execution in Nigerian bonds, Treasury Bills, money market instruments and USD Eurobonds.',
  url: (process.env.SITE_URL ?? 'https://kroskpartners.com').replace(/\/$/, ''),
  phone: '+234 803 801 8023',
  phoneHref: 'tel:+2348038018023',
  email: 'Info@kroskpartners.com',
  emailHref: 'mailto:Info@kroskpartners.com',
  address: {
    line1: '6, Tunde Fisayo Street',
    line2: 'Off Babatunde Anjous Avenue, Lekki Phase 1',
    city: 'Lagos',
    state: 'Lagos State',
    country: 'Nigeria',
    mapsHref:
      'https://www.google.com/maps/search/?api=1&query=6+Tunde+Fisayo+Street+Lekki+Phase+1+Lagos',
  },
  hours: 'Monday to Friday, 8:00 AM to 5:00 PM WAT',
  parent: 'Drosk Company Limited',
  foundation: 'Drosk Development Foundation',
};

export const NAV = [
  { label: 'About', href: '/about' },
  { label: 'Trading Desks', href: '/services', children: true },
  { label: 'Team', href: '/team' },
  { label: 'Insights', href: '/insights' },
  { label: 'Calculator', href: '/calculator' },
] as const;

export const COUNTERPARTY_CATEGORIES = [
  'Pension Fund Administrator (PFA)',
  'FMDQ dealing bank',
  'Asset manager',
  'Insurance / corporate treasury',
  'Foreign portfolio investor',
  'Other institution',
] as const;

export const MANDATE_TYPES = [
  'Two-way price (bid / offer)',
  'Firm buy order',
  'Firm sell order',
  'Relative value / duration switch',
] as const;

export const CONTACT_TOPICS = [
  'Government & Corporate Bonds',
  'Treasury Bills',
  'Money Market & Commercial Papers',
  'Nigerian Eurobonds (USD)',
  'Counterparty onboarding & compliance',
  'General enquiry',
] as const;
