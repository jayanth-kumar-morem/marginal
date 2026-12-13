import type { MetadataRoute } from 'next';

const site = process.env.MARGINAL_SITE_URL ?? 'http://localhost:3100';

/**
 * The landing page may be indexed; the app behind the access gate may not. The social card and the
 * landing page's images stay allowed: Twitter's card crawler obeys robots.txt.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: ['/$', '/opengraph-image', '/images/'], disallow: ['/'] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
