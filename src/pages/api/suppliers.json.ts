import type { APIRoute } from 'astro';
import { getD1Database } from '../../lib/data';
import { getMatchingChineseCategoryTerms } from '../../lib/i18n';
import { enforcePublicRateLimit } from '../../lib/rate-limit';
import { normalizeSupplierQuery, publicSupplierMatch, SUPPLIER_SEARCH_LIMIT } from '../../lib/public-supplier-search';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };

export const GET: APIRoute = async ({ request, locals, url }) => {
  const query = normalizeSupplierQuery(url.searchParams.get('q') ?? '');
  if (!query || [...query].length < 2 || [...url.searchParams].length !== 1) {
    return Response.json({ error: 'Supply a search term of 2–100 characters.' }, { status: 400, headers });
  }

  const rate = await enforcePublicRateLimit(request, locals, {
    scope: 'public_supplier_search', windowSeconds: 60, maxRequests: 30, requireD1: true,
  });
  if (!rate.allowed) {
    return Response.json({ error: rate.unavailable ? 'Search temporarily unavailable.' : 'Too many searches.' }, {
      status: rate.unavailable ? 503 : 429,
      headers: { ...headers, 'Retry-After': String(rate.retryAfter) },
    });
  }

  const db = await getD1Database();
  if (!db) return Response.json({ error: 'Search temporarily unavailable.' }, { status: 503, headers });

  const term = '%' + query.replace(/[!%_]/g, '!$&') + '%';
  const translatedCategories = getMatchingChineseCategoryTerms(query).slice(0, 8);
  const translatedFilters = translatedCategories.map(() => " OR chinese_official_category LIKE ? ESCAPE '!'").join('');
  try {
    const { results } = await db.prepare(
      "SELECT shop_id, name, clean_name, district, booth_no, is_direct_factory FROM suppliers " +
      "WHERE (clean_name LIKE ? ESCAPE '!' OR company_name LIKE ? ESCAPE '!' " +
      "OR booth_no LIKE ? ESCAPE '!' OR chinese_official_category LIKE ? ESCAPE '!' " +
      "OR sample_products LIKE ? ESCAPE '!' " + translatedFilters + ") ORDER BY shop_id LIMIT ?"
    ).bind(term, term, term, term, term,
      ...translatedCategories.map(category => '%' + category.replace(/[!%_]/g, '!$&') + '%'),
      SUPPLIER_SEARCH_LIMIT
    ).all();
    return Response.json({ data: (results ?? []).map(publicSupplierMatch).filter(Boolean) }, { headers });
  } catch {
    return Response.json({ error: 'Search temporarily unavailable.' }, { status: 503, headers });
  }
};
