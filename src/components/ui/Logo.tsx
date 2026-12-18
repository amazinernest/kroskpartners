type Props = { tone?: 'dark' | 'light'; className?: string; withWordmark?: boolean };

/** Krosk Partners emblem (wings + chevron) with wordmark. Geometry from the official emblem SVG. */
export function Logo({ tone = 'dark', className = '', withWordmark = true }: Props) {
  const chevron = tone === 'light' ? '#FFFFFF' : '#081426';
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 960 154" width="62" height="10" aria-hidden="true" className="shrink-0 overflow-visible">
        <polygon points="0,19 400,19 400,152 349,137 349,67 136,67" fill={tone === 'light' ? '#2fae62' : '#086430'} />
        <polygon points="960,19 560,19 560,152 611,137 611,67 824,67" fill={tone === 'light' ? '#2fae62' : '#086430'} />
        <path d="M480,2 L401,70 L401,150 L409,145 L409,74 L480,14 L551,74 L551,145 L559,150 L559,70 Z" fill={chevron} />
        <path d="M480,74 L409,145 L415,150 L480,85 L545,150 L551,145 Z" fill={chevron} />
      </svg>
      {withWordmark && (
        <span className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] leading-none whitespace-nowrap">
          Krosk Partners
        </span>
      )}
    </span>
  );
}
