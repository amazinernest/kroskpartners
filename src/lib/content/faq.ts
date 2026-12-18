/**
 * FAQ answers are drawn only from facts already published on the firm's
 * website (desk specifications, hours, onboarding requirements, governance).
 */
export const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: 'About inter-dealer broking',
    items: [
      {
        q: 'What does an inter-dealer broker do?',
        a: 'An inter-dealer broker (IDB) sits between institutions that want to buy and sell, gathering bids and offers and matching them. Krosk Partners does this for Nigerian fixed income — bonds, Treasury Bills, money market instruments and Eurobonds — under the rules that FMDQ OTC Securities Exchange sets for Associate Member IDBs.',
      },
      {
        q: 'Does Krosk Partners trade on its own account?',
        a: 'No. As an inter-dealer broker we do not take proprietary positions or directional views with the firm’s capital. Our role is to find the other side of your trade at the best available price, which removes the conflict of interest that comes with dealing against a principal.',
      },
      {
        q: 'Is my identity revealed to the other side of the trade?',
        a: 'Not before the trade is affirmed. Order flow and pre-trade indications are handled behind information barriers, and counterparties remain anonymous to each other until affirmation.',
      },
    ],
  },
  {
    group: 'Trading with us',
    items: [
      {
        q: 'Who can trade through Krosk Partners?',
        a: 'Institutional counterparties: FMDQ dealing banks, Pension Fund Administrators, asset managers, insurers and corporate treasuries, and foreign portfolio investors for the Eurobond desk.',
      },
      {
        q: 'What are the minimum trade sizes?',
        a: 'Minimum lots are ₦50,000,000 face value for bonds and commercial paper, ₦100,000,000 nominal for Treasury Bills and $200,000 nominal for Eurobonds.',
      },
      {
        q: 'How are trades settled?',
        a: 'Naira instruments settle delivery-versus-payment through the Central Securities Clearing System (CSCS) — T+0 or T+2 for bills, T+2 for bonds, and T+0 to T+2 for money market paper. Eurobonds settle through Euroclear and Clearstream.',
      },
      {
        q: 'When is the desk open?',
        a: 'Monday to Friday, 8:00 AM to 5:00 PM West Africa Time, in line with FMDQ secondary market hours. Requests sent outside these hours are attended to when the desk reopens.',
      },
      {
        q: 'Are the rates on this website live?',
        a: 'No. The levels shown on the website are indicative, updated by the desk, and are not an offer to deal. For an executable price, request a quote or call the desk.',
      },
    ],
  },
  {
    group: 'Onboarding',
    items: [
      {
        q: 'How do we become a counterparty?',
        a: 'Send an onboarding enquiry through the contact page or call the desk. Our compliance team will take you through the documentation, which includes an FMDQ IDB bilateral brokerage agreement, an authorised dealer signatory mandate and your CSCS DvP account details.',
      },
      {
        q: 'What is the yield calculator for?',
        a: 'It applies standard market conventions to estimate consideration and yield on bills, commercial paper and coupon bonds, so you can sanity-check a level before you call. It is a simulation only; final settlement amounts are confirmed on affirmation.',
      },
    ],
  },
];
