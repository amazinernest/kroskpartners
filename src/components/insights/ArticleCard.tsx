import Image from 'next/image';
import Link from 'next/link';
import type { Article } from '@/lib/db/schema';
import { formatDate, readingMinutes } from '@/lib/format';
import { mediaUrl } from '@/lib/media';

export function ArticleCard({ a, size = 'md', priority, reveal = true }: { a: Article; size?: 'lg' | 'md'; priority?: boolean; reveal?: boolean }) {
  return (
    <article className="group relative flex flex-col" data-reveal={reveal ? '' : undefined}>
      <div className={`media-frame ${size === 'lg' ? 'aspect-[16/10]' : 'aspect-[16/10]'}`}>
        {a.coverImage ? (
          <Image
            src={mediaUrl(a.coverImage)}
            alt={a.coverAlt ?? ''}
            fill
            priority={priority}
            sizes={size === 'lg' ? '(min-width:1024px) 60vw, 100vw' : '(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-slate">
        <span className="tag !py-1">{a.category}</span>
        <time dateTime={a.publishedAt?.toISOString()}>{formatDate(a.publishedAt)}</time>
        <span aria-hidden="true">·</span>
        <span>{readingMinutes(a.body)} min read</span>
      </div>
      <h3 className={`mt-3 tracking-[-0.03em] ${size === 'lg' ? 'text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.08]' : 'text-[1.4rem] leading-[1.15]'}`}>
        <Link href={`/insights/${a.slug}`} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 after:absolute after:inset-0 group-hover:bg-[length:100%_1px]">
          {a.title}
        </Link>
      </h3>
      <p className={`mt-3 text-slate ${size === 'lg' ? 'max-w-2xl' : 'line-clamp-3 text-[0.95rem]'}`}>{a.excerpt}</p>
      <p className="mt-4 text-[0.8125rem]">By <span className="font-medium">{a.authorName}</span></p>
    </article>
  );
}
