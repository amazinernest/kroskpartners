import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/content/site';
import { DESKS } from '@/lib/content/desks';
import { getPublishedSlugs } from '@/lib/queries';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const statics = ['', '/about', '/services', '/team', '/insights', '/calculator', '/faq', '/contact', '/privacy', '/terms'].map((p) => ({
    url: `${SITE.url}${p}`,
    lastModified: now,
    changeFrequency: (p === '' || p === '/insights' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
    priority: p === '' ? 1 : p === '/services' || p === '/contact' ? 0.9 : 0.7,
  }));
  const desks = DESKS.map((d) => ({ url: `${SITE.url}/services/${d.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 }));
  let articles: MetadataRoute.Sitemap = [];
  try {
    articles = (await getPublishedSlugs()).map((a) => ({ url: `${SITE.url}/insights/${a.slug}`, lastModified: a.updatedAt, changeFrequency: 'yearly' as const, priority: 0.6 }));
  } catch {
    /* database unavailable at build: sitemap is regenerated on revalidate */
  }
  return [...statics, ...desks, ...articles];
}
