import type { APIRoute } from 'astro';
import { CATEGORY_HUBS } from '../../lib/categories';
import { DISTRICT_HUBS } from '../../lib/districts';
import { SITEMAP_LASTMOD, renderLastmodLine } from '../../lib/sitemap-lastmod';

export const GET: APIRoute = async () => {
  const staticUrls = [
    { loc: 'https://sinotradelink.com/', priority: '1.0', changefreq: 'daily', lastmod: SITEMAP_LASTMOD.home },
    { loc: 'https://sinotradelink.com/directory', priority: '0.9', changefreq: 'daily', lastmod: SITEMAP_LASTMOD.directory },
    { loc: 'https://sinotradelink.com/market-map', priority: '0.9', changefreq: 'weekly', lastmod: SITEMAP_LASTMOD.marketMap },
    { loc: 'https://sinotradelink.com/sourcing-guide', priority: '0.9', changefreq: 'weekly', lastmod: SITEMAP_LASTMOD.sourcingGuide },
    { loc: 'https://sinotradelink.com/countries', priority: '0.9', changefreq: 'weekly', lastmod: SITEMAP_LASTMOD.countries },
    { loc: 'https://sinotradelink.com/for-suppliers', priority: '0.8', changefreq: 'weekly', lastmod: SITEMAP_LASTMOD.forSuppliers },
    { loc: 'https://sinotradelink.com/about', priority: '0.7', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.about },
    { loc: 'https://sinotradelink.com/how-it-works', priority: '0.7', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.howItWorks },
    { loc: 'https://sinotradelink.com/contact', priority: '0.7', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.contact },
    { loc: 'https://sinotradelink.com/privacy', priority: '0.5', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.privacy },
    { loc: 'https://sinotradelink.com/terms', priority: '0.5', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.terms },
    { loc: 'https://sinotradelink.com/refund', priority: '0.5', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.refund },
    { loc: 'https://sinotradelink.com/takedown', priority: '0.5', changefreq: 'monthly', lastmod: SITEMAP_LASTMOD.takedown },
    // Clean, indexable Yiwu Market District Hubs (/district/[slug])
    ...DISTRICT_HUBS.map(hub => ({
      loc: `https://sinotradelink.com/district/${hub.slug}`,
      priority: '0.85',
      changefreq: 'weekly',
      lastmod: SITEMAP_LASTMOD.district
    })),
    // Dedicated Programmatic Category Hubs (/category/[slug])
    ...CATEGORY_HUBS.map(hub => ({
      loc: `https://sinotradelink.com/category/${hub.slug}`,
      priority: '0.9',
      changefreq: 'weekly',
      lastmod: SITEMAP_LASTMOD.category
    })),
  ];

  const xmlEntries = staticUrls.map(u => `  <url>
    <loc>${u.loc}</loc>${renderLastmodLine(u.lastmod)}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800'
    }
  });
};
