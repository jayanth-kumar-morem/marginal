import type { MetadataRoute } from 'next';

/** One public page: the landing page. Everything else sits behind the access gate. */
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.MARGINAL_SITE_URL ?? 'http://localhost:3100';
  return [{ url: `${site.replace(/\/$/, '')}/`, changeFrequency: 'weekly', priority: 1 }];
}
