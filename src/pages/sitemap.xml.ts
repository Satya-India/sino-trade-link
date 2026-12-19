import type { APIRoute } from 'astro';
import { getStats } from '../lib/data';
import { SITEMAP_LASTMOD, maxLastmod, renderLastmodLine } from '../lib/sitemap-lastmod';

export const GET: APIRoute = async () => {
  const stats = await getStats();
  const total = stats.totalSuppliers || 27706;
  const pageSize = 5000;
  const pageCount = Math.ceil(total / pageSize);

  const pagesLastmod = renderLastmodLine(
    maxLastmod(
      SITEMAP_LASTMOD.home,
      SITEMAP_LASTMOD.directory,
      SITEMAP_LASTMOD.marketMap,
      SITEMAP_LASTMOD.sourcingGuide,
      SITEMAP_LASTMOD.countries,
      SITEMAP_LASTMOD.forSuppliers,
      SITEMAP_LASTMOD.about,
      SITEMAP_LASTMOD.howItWorks,
      SITEMAP_LASTMOD.contact,
      SITEMAP_LASTMOD.privacy,
      SITEMAP_LASTMOD.terms,
      SITEMAP_LASTMOD.refund,
      SITEMAP_LASTMOD.takedown,
      SITEMAP_LASTMOD.district,
      SITEMAP_LASTMOD.category
    )
  );
  const countriesLastmod = renderLastmodLine(
    maxLastmod(SITEMAP_LASTMOD.countries, SITEMAP_LASTMOD.country)
  );
  const i18nLastmod = renderLastmodLine(
    maxLastmod(
      SITEMAP_LASTMOD.localeHome,
      SITEMAP_LASTMOD.localeDirectory,
      SITEMAP_LASTMOD.localeCountries,
      SITEMAP_LASTMOD.localeCountry
    )
  );
  const suppliersLastmod = renderLastmodLine(SITEMAP_LASTMOD.supplier);

  const supplierSitemaps: string[] = [];
  for (let i = 1; i <= pageCount; i++) {
    supplierSitemaps.push(`  <sitemap>
    <loc>https://sinotradelink.com/sitemaps/suppliers-${i}.xml</loc>${suppliersLastmod}
  </sitemap>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://sinotradelink.com/sitemaps/pages.xml</loc>${pagesLastmod}
  </sitemap>
  <sitemap>
    <loc>https://sinotradelink.com/sitemaps/countries.xml</loc>${countriesLastmod}
  </sitemap>
  <sitemap>
    <loc>https://sinotradelink.com/sitemaps/i18n.xml</loc>${i18nLastmod}
  </sitemap>
${supplierSitemaps.join('\n')}
</sitemapindex>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800'
    }
  });
};
