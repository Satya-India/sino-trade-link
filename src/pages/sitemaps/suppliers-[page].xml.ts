import type { APIRoute } from 'astro';
import { getD1Database, getAllSuppliers } from '../../lib/data';
import { SITEMAP_LASTMOD, maxLastmod, renderLastmodLine } from '../../lib/sitemap-lastmod';

export const GET: APIRoute = async ({ params }) => {
  const pageParam = params.page;
  const pageNum = parseInt(pageParam || '1', 10);

  if (isNaN(pageNum) || pageNum < 1) {
    return new Response('Invalid sitemap page', { status: 404 });
  }

  const pageSize = 5000;
  const offset = (pageNum - 1) * pageSize;

  let rows: Array<{ id: string; createdAt?: string }> = [];

  const db = await getD1Database();
  if (db) {
    try {
      const { results } = await db
        .prepare("SELECT shop_id, created_at FROM suppliers ORDER BY shop_id ASC LIMIT ? OFFSET ?")
        .bind(pageSize, offset)
        .all();
      if (results && results.length > 0) {
        rows = results.map((r: any) => ({
          id: String(r.shop_id),
          createdAt: r.created_at ? String(r.created_at) : undefined,
        }));
      }
    } catch (err) {
      console.error('[D1 Error] sitemap suppliers query failed:', err);
    }
  }

  if (rows.length === 0) {
    const all = getAllSuppliers();
    rows = all.slice(offset, offset + pageSize).map((s) => ({ id: String(s.shop_id) }));
  }

  if (rows.length === 0 && pageNum > 1) {
    return new Response('Sitemap page not found', { status: 404 });
  }

  const urls = rows
    .map((r) => {
      const lastmod = maxLastmod(r.createdAt, SITEMAP_LASTMOD.supplier);
      return `  <url>
    <loc>https://sinotradelink.com/supplier/${r.id}</loc>${renderLastmodLine(lastmod)}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800'
    }
  });
};
