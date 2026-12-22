/**
 * Trading desk content. Desk structure changes rarely and is tied to the
 * firm's FMDQ registration, so it is versioned in code rather than the CMS.
 * Figures (lot sizes, settlement, conventions) are carried over unchanged
 * from the previous website.
 */
export interface Desk {
  slug: string;
  legacyId: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  overview: string[];
  instruments: string[];
  counterparties: string[];
  specs: { label: string; value: string }[];
  rfqDesk: string;
  art: string;
  artAlt: string;
  insightTags: string[];
}

export const DESKS: Desk[] = [
  {
    slug: 'government-corporate-bonds',
    legacyId: 'bonds',
    number: '01',
    title: 'Government & Corporate Bonds',
    shortTitle: 'Bonds',
    tagline: 'The full FGN curve, sub-nationals and investment-grade corporates.',
    summary:
      'Primary and secondary intermediation across the Nigerian sovereign curve: FGN bonds from 2 to 30 years, sovereign Sukuk, state infrastructure bonds and senior corporate debt. We quote two-way prices and keep identities confidential until the trade is affirmed.',
    overview: [
      'Bond desks need to move size without showing their hand. We work both sides of the FGN curve every trading day, gathering indications from dealing banks and buy-side institutions and matching interest at a price both sides can accept.',
      'Because we never take a position of our own, the only thing we are optimising for is execution quality: tight two-way prices, confidentiality before affirmation, and clean delivery-versus-payment settlement through CSCS.',
    ],
    instruments: [
      'FGN benchmark bonds (2Y to 30Y)',
      'Federal Government of Nigeria Sukuk',
      'Sub-national state infrastructure bonds',
      'Investment-grade corporate debentures',
    ],
    counterparties: ['Pension Fund Administrators', 'Commercial banks', 'Merchant banks', 'Insurers'],
    specs: [
      { label: 'Market', value: 'FMDQ OTC secondary market' },
      { label: 'Settlement', value: 'T+2 business days (DvP)' },
      { label: 'Coupon convention', value: 'Semi-annual, Actual/Actual' },
      { label: 'Minimum lot', value: '₦50,000,000 face value' },
      { label: 'Quotation', value: 'Clean price & yield to maturity' },
      { label: 'Clearing', value: 'CSCS delivery-versus-payment' },
    ],
    rfqDesk: 'Government & Corporate Bonds',
    art: '/images/desks/bonds.webp',
    artAlt: 'Rendered visual of a long yield curve sweeping across thirty years of maturities',
    insightTags: ['Fixed Income Desk', 'Sovereign Borrowing Window', 'Fiscal & Debt Analysis', 'Finance and Investing'],
  },
  {
    slug: 'treasury-bills',
    legacyId: 'tbills',
    number: '02',
    title: 'Treasury Bills (NTBs & OMO)',
    shortTitle: 'Treasury Bills',
    tagline: 'Short-dated sovereign and central bank paper, priced continuously.',
    summary:
      'Continuous two-way price discovery in 91-, 182- and 364-day Nigerian Treasury Bills and CBN Open Market Operation bills, connecting bank treasuries and buy-side portfolio managers who need to adjust short-end exposure quickly.',
    overview: [
      'The bills curve is where liquidity shows up first, and where it disappears first when CRR debits or policy moves hit the system. Our brokers stay on the screens and the phones through those moments so that a firm bid or offer can still find the other side.',
      'Quotes are made on discount rate with true yield shown alongside, and trades settle same-day or T+2 through CSCS.',
    ],
    instruments: [
      '91-day Nigerian Treasury Bills',
      '182-day Nigerian Treasury Bills',
      '364-day benchmark Treasury Bills',
      'CBN Open Market Operations (OMO) bills',
    ],
    counterparties: ['Bank treasuries', 'Discount houses', 'Pension Fund Administrators', 'Asset managers'],
    specs: [
      { label: 'Day count', value: 'Actual / 365' },
      { label: 'Price discovery', value: 'Discount rate & true yield' },
      { label: 'Settlement', value: 'T+0 / T+2 (DvP)' },
      { label: 'Minimum lot', value: '₦100,000,000 nominal' },
      { label: 'Clearing', value: 'Central Securities Clearing System (CSCS)' },
      { label: 'Oversight', value: 'FMDQ OTC / CBN' },
    ],
    rfqDesk: 'Treasury Bills',
    art: '/images/desks/tbills.webp',
    artAlt: 'Rendered visual of short, stacked maturity columns representing 91, 182 and 364-day bills',
    insightTags: ['Central Bank Decisions', 'Maturity & Coupon Cycles', 'Monetary Policy'],
  },
  {
    slug: 'money-market',
    legacyId: 'moneymarket',
    number: '03',
    title: 'Commercial Papers & Money Market',
    shortTitle: 'Money Market',
    tagline: 'Working-capital paper and interbank liquidity, matched on tenor.',
    summary:
      'Wholesale intermediation in rated commercial paper, bankers’ acceptances, interbank placements and repo, matching corporate issuers with institutional treasurers looking for a yield pick-up over sovereign bills.',
    overview: [
      'Money market flows are bespoke: tenor, rating and settlement date all have to line up. We hold the details of both sides and do the matching, so treasurers see a clean firm price rather than a negotiation.',
      'Paper is limited to rated, FMDQ-registered issues, and settlement can be arranged T+0, T+1 or T+2 to suit the cash position on each side.',
    ],
    instruments: [
      'Rated commercial papers (CPs)',
      'Bankers’ acceptances & promissory notes',
      'Interbank placements & tenor matching',
      'Open Buy Back (OBB) & repo intermediation',
    ],
    counterparties: ['Corporate treasurers', 'Money market funds', 'Banks'],
    specs: [
      { label: 'Tenors', value: '90 to 270 days' },
      { label: 'Settlement', value: 'T+0 / T+1 / T+2 (bespoke)' },
      { label: 'Credit ratings', value: 'A- to AAA only' },
      { label: 'Minimum lot', value: '₦50,000,000 face value' },
      { label: 'Indicative spread', value: '150 to 400 bps over NTBs' },
      { label: 'Registry', value: 'FMDQ OTC commercial paper registry' },
      { label: 'Clearing', value: 'CSCS & settlement banks' },
    ],
    rfqDesk: 'Money Market & Commercial Papers',
    art: '/images/desks/money-market.webp',
    artAlt: 'Rendered visual of liquidity flowing between two points in fine parallel lines',
    insightTags: ['Maturity & Coupon Cycles', 'Central Bank Decisions'],
  },
  {
    slug: 'eurobonds',
    legacyId: 'eurobonds',
    number: '04',
    title: 'Nigerian Eurobonds (USD)',
    shortTitle: 'Eurobonds',
    tagline: 'Dollar-denominated sovereign and Tier-1 bank debt, on and offshore.',
    summary:
      'Execution in Federal Republic of Nigeria USD Eurobonds and Tier-1 Nigerian bank senior notes for asset managers, family offices, PFAs and foreign portfolio investors, settling through Euroclear and Clearstream.',
    overview: [
      'Nigerian Eurobonds trade in a global market but are priced by a local one. We sit in Lagos, close to the domestic holders, and bridge them to offshore demand through standard international settlement.',
      'Coverage spans the sovereign strip from the 2027s to the 2051s and the senior USD notes of Tier-1 Nigerian banks.',
    ],
    instruments: [
      'FGN USD Eurobonds (2027, 2031, 2047 and others)',
      'Tier-1 Nigerian bank USD senior notes',
      'Diaspora sovereign USD bonds',
      'Supranational African development USD facilities',
    ],
    counterparties: ['Offshore asset managers', 'Domestic PFAs', 'Private wealth desks', 'Family offices'],
    specs: [
      { label: 'Custody', value: 'Euroclear & Clearstream' },
      { label: 'Currency', value: 'United States dollars (USD)' },
      { label: 'Day count', value: '30/360, semi-annual' },
      { label: 'Minimum lot', value: '$200,000 nominal' },
      { label: 'Execution', value: 'Voice & STP messaging' },
      { label: 'Benchmark maturities', value: '2027 · 2031 · 2038 · 2047 · 2051' },
    ],
    rfqDesk: 'Nigerian Eurobonds (USD)',
    art: '/images/desks/eurobonds.webp',
    artAlt: 'Rendered visual of a dotted globe with arcs connecting Lagos to international financial centres',
    insightTags: ['Fiscal & Debt Analysis', 'Sovereign Borrowing Window'],
  },
];

export const RFQ_DESKS = [...DESKS.map((d) => d.rfqDesk), 'General Fixed Income'] as const;

export const getDesk = (slug: string) => DESKS.find((d) => d.slug === slug);
