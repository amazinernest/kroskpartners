export function SectionTag({ children, dark, dot = true, className = '' }: { children: React.ReactNode; dark?: boolean; dot?: boolean; className?: string }) {
  return (
    <span className={`tag ${dark ? 'tag-dark' : ''} ${dot ? (dark ? 'tag-dot' : 'tag-dot tag-light-dot') : ''} ${className}`} data-reveal>
      {children}
    </span>
  );
}
