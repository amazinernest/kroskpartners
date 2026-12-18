export const formatDate = (d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  d ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', ...opts }).format(new Date(d)) : '';

export const formatDateTime = (d: Date | string | null | undefined) =>
  formatDate(d, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export type Block = { type: 'p' | 'h2' | 'quote'; text: string };

/** Parses the plain-text article format stored by the CMS into safe blocks. */
export function parseBody(body: string): Block[] {
  return body
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      if (chunk.startsWith('## ')) return { type: 'h2', text: chunk.slice(3).trim() } as Block;
      if (chunk.startsWith('> ')) return { type: 'quote', text: chunk.replace(/^>\s?/gm, '').trim() } as Block;
      return { type: 'p', text: chunk.replace(/\n/g, ' ') } as Block;
    });
}
