export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading">
      <svg viewBox="0 0 960 154" width="140" aria-hidden="true" className="overflow-visible">
        <g fill="none" stroke="#086430" strokeWidth="8" strokeDasharray="1400" strokeDashoffset="1400" style={{ animation: 'draw 1.4s cubic-bezier(.76,0,.24,1) infinite alternate' }}>
          <polygon points="0,19 400,19 400,152 349,137 349,67 136,67" />
          <polygon points="960,19 560,19 560,152 611,137 611,67 824,67" />
          <path d="M480,2 L401,70 L401,150 L409,145 L409,74 L480,14 L551,74 L551,145 L559,150 L559,70 Z" stroke="#081426" />
        </g>
      </svg>
    </div>
  );
}
