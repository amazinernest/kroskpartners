const steps = [
  {
    n: '01',
    label: 'Indication',
    title: 'You tell us what you need to move',
    body: 'Side, size and instrument — by phone, Bloomberg chat or the request form. Nothing reaches the market with your name attached.',
    figure: 'indication',
  },
  {
    n: '02',
    label: 'Price discovery',
    title: 'We find the other side',
    body: 'Brokers canvass dealing banks and buy-side institutions and come back with a firm two-way price, not a guess.',
    figure: 'discovery',
  },
  {
    n: '03',
    label: 'Affirmation',
    title: 'Both sides agree the trade',
    body: 'The deal is affirmed under FMDQ OTC rules. Only at this point are the counterparties disclosed to each other.',
    figure: 'affirm',
  },
  {
    n: '04',
    label: 'Settlement',
    title: 'Delivery versus payment',
    body: 'Naira instruments settle DvP through CSCS on T+0 to T+2. Eurobonds settle through Euroclear and Clearstream.',
    figure: 'settle',
  },
];

function Figure({ kind }: { kind: string }) {
  const stroke = 'currentColor';
  return (
    <svg viewBox="0 0 320 160" className="h-full w-full text-ink" fill="none" aria-hidden="true">
      {kind === 'indication' && (
        <g strokeWidth="1.2">
          <rect x="30" y="50" width="120" height="60" rx="3" stroke={stroke} />
          <text x="44" y="76" className="num" fontSize="11" fill="currentColor">SELL ₦500M</text>
          <text x="44" y="95" className="num" fontSize="11" fill="#4a5263">FGN 2034</text>
          <path d="M150 80h70" stroke={stroke} strokeDasharray="3 4" />
          <circle cx="250" cy="80" r="26" stroke={stroke} />
          <circle cx="250" cy="80" r="5" fill="#0b7d3d" stroke="none" />
          <text x="226" y="128" fontSize="10" className="num" fill="#4a5263">THE DESK</text>
        </g>
      )}
      {kind === 'discovery' && (
        <g strokeWidth="1.2">
          <circle cx="160" cy="80" r="10" fill="#0b7d3d" stroke="none" />
          {[...Array(7)].map((_, i) => {
            const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
            const x = 160 + Math.cos(a) * 110, y = 80 + Math.sin(a) * 58;
            return (
              <g key={i}>
                <path d={`M160 80 L${x.toFixed(1)} ${y.toFixed(1)}`} stroke={stroke} strokeOpacity=".35" />
                <rect x={x - 7} y={y - 7} width="14" height="14" rx="2" stroke={stroke} fill="#fbfaf6" />
              </g>
            );
          })}
        </g>
      )}
      {kind === 'affirm' && (
        <g strokeWidth="1.2">
          <rect x="30" y="48" width="90" height="64" rx="3" stroke={stroke} />
          <rect x="200" y="48" width="90" height="64" rx="3" stroke={stroke} />
          <text x="48" y="85" fontSize="11" className="num" fill="currentColor">BID 18.95</text>
          <text x="214" y="85" fontSize="11" className="num" fill="currentColor">OFFER 18.95</text>
          <path d="M120 80h80" stroke={stroke} />
          <circle cx="160" cy="80" r="14" fill="#b4f34b" stroke={stroke} />
          <path d="m153 80 5 5 9-10" stroke={stroke} strokeWidth="1.6" />
        </g>
      )}
      {kind === 'settle' && (
        <g strokeWidth="1.2">
          <path d="M40 60h240" stroke={stroke} />
          <path d="M280 100H40" stroke={stroke} />
          <path d="m270 54 10 6-10 6M50 94l-10 6 10 6" stroke={stroke} />
          <text x="40" y="48" fontSize="10" className="num" fill="#4a5263">SECURITIES →</text>
          <text x="208" y="122" fontSize="10" className="num" fill="#4a5263">← CASH</text>
          <rect x="128" y="66" width="64" height="28" rx="3" fill="#07111f" />
          <text x="143" y="84" fontSize="11" className="num" fill="#b4f34b">CSCS</text>
        </g>
      )}
    </svg>
  );
}

/** "How a trade moves": the left column stays put while step cards stack over each other. */
export function TradeFlow() {
  return (
    <section className="section-y bg-paper" aria-labelledby="flow-title" data-header-theme="light">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:h-fit">
          <span className="tag tag-dot tag-light-dot" data-reveal>How a trade moves</span>
          <h2 id="flow-title" className="mt-5 text-h2" data-split>From a phone call to settled paper.</h2>
          <p className="mt-6 max-w-md text-slate" data-reveal>
            An inter-dealer broker exists to make large trades possible without moving the market against you. This is what that looks like at our desk.
          </p>
          <ol className="mt-10 hidden border-t border-rule lg:block">
            {steps.map((s) => (
              <li key={s.n} className="flex items-baseline gap-4 border-b border-rule py-3 text-[0.95rem]">
                <span className="num text-xs text-emerald">{s.n}</span>
                {s.label}
              </li>
            ))}
          </ol>
        </div>
        <ol className="relative grid gap-6">
          {steps.map((s, i) => (
            <li
              key={s.n}
              className="sticky rounded-sm border border-rule bg-card p-6 shadow-card md:p-10"
              style={{ top: `calc(var(--header-h) + 1.5rem + ${i * 1.25}rem)` }}
            >
              <div className="flex items-center gap-3">
                <span className="num rounded-[2px] bg-signal px-2 py-1 text-xs text-ink">{s.n}</span>
                <span className="tag">{s.label}</span>
              </div>
              <div className="mt-8 grid gap-8 md:grid-cols-[1fr_15rem] md:items-end">
                <div>
                  <h3 className="text-h3">{s.title}</h3>
                  <p className="mt-3 max-w-md text-slate">{s.body}</p>
                </div>
                <div className="h-32 md:h-36"><Figure kind={s.figure} /></div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
