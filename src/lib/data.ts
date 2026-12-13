import fs from 'node:fs';
import path from 'node:path';
import { translateChineseCategory, getMatchingChineseCategoryTerms } from './i18n';

export interface Supplier {
  name: string;
  clean_name: string;
  international_mobile: string;
  unmasked_direct_phone: string;
  contact_person: string;
  district: string;
  floor: string;
  gate: string;
  street: string;
  booth_no: string;
  is_direct_factory: string;
  years_in_futian: number;
  market_credit_score: string;
  chinese_official_category: string;
  english_category?: string;
  trust_badges: string;
  sample_products: string;
  full_location: string;
  delivery_address: string;
  shop_id: string;
  all_wechats: string;
  email: string;
  company_name: string;
}

export interface MarketStats {
  totalSuppliers: number;
  unmaskedPhoneCount: number;
  phoneCoverageRate: string;
  veteranSuppliers: number;
  byDistrict: Record<string, number>;
}

// Memory cache for fallback search index
let cachedSuppliers: Supplier[] | null = null;
let lastLoadTime = 0;
let d1Instance: any = null;

let cachedStats: MarketStats | null = null;
let lastStatsTime = 0;
const STATS_CACHE_TTL = 3600 * 1000 * 24; // 24 hours

let cachedFeatured: Supplier[] | null = null;
let lastFeaturedTime = 0;
const FEATURED_CACHE_TTL = 3600 * 1000 * 24; // 24 hours

export async function getD1Database(): Promise<any> {
  if (d1Instance) return d1Instance;
  try {
    // In Astro on Cloudflare Workers, bindings are in 'cloudflare:workers'
    // @ts-ignore
    const cf = await import('cloudflare:workers');
    if (cf?.env?.DB) {
      d1Instance = cf.env.DB;
      return d1Instance;
    }
  } catch {
    // Expected in build-time / non-workerd environments
  }
  return undefined;
}

function enrichSupplierCategory(supplier: Supplier): Supplier {
  const rawCat = supplier.chinese_official_category || '';
  if (!rawCat) {
    return { ...supplier, english_category: '' };
  }
  const englishCat = translateChineseCategory(rawCat, 'en', false);
  const formattedCat = translateChineseCategory(rawCat, 'en', true);
  return {
    ...supplier,
    english_category: englishCat,
    chinese_official_category: formattedCat || rawCat
  };
}

function convertIndexItem(item: any): Supplier {
  const rawCat = item.c || '';
  const englishCat = rawCat ? translateChineseCategory(rawCat, 'en', false) : '';
  const formattedCat = rawCat ? translateChineseCategory(rawCat, 'en', true) : '';
  return {
    shop_id: String(item.i),
    name: item.n,
    clean_name: item.n,
    company_name: item.n,
    district: String(item.d),
    floor: String(item.fl),
    gate: String(item.g),
    street: String(item.st),
    booth_no: String(item.b),
    contact_person: item.cp || 'Stall Manager',
    is_direct_factory: item.f === 1 ? 'Yes' : 'No',
    years_in_futian: Number(item.y) || 0,
    market_credit_score: String(item.s || '7.5'),
    unmasked_direct_phone: item.p || '',
    international_mobile: item.p ? (item.p.startsWith('+86') ? item.p : `+86-${item.p}`) : '',
    sample_products: item.pr || '',
    chinese_official_category: formattedCat,
    english_category: englishCat,
    full_location: `District ${item.d}, Floor ${item.fl}, Gate ${item.g}, Street ${item.st}, Booth ${item.b}`,
    delivery_address: `Yiwu International Trade City District ${item.d}, Booth ${item.b}`,
    trust_badges: item.f === 1 ? 'Direct Factory' : 'Directory Listing',
    all_wechats: item.p || '',
    email: ''
  };
}

function resolveDataFilePath(): string | null {
  const candidates = [
    path.resolve(process.cwd(), 'public/search-index.json'),
    path.resolve(process.cwd(), '../data/futian_suppliers/futian_suppliers.json'),
    path.resolve(process.cwd(), 'data/futian_suppliers/futian_suppliers.json')
  ];
  for (const c of candidates) {
    try {
      if (fs.existsSync(c)) {
        return c;
      }
    } catch {
      // Ignored in edge workers
    }
  }
  return null;
}

export function getAllSuppliers(): Supplier[] {
  const now = Date.now();
  if (cachedSuppliers && (now - lastLoadTime < 10000)) {
    return cachedSuppliers;
  }

  try {
    const filePath = resolveDataFilePath();
    if (filePath && fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(content);
      if (filePath.endsWith('search-index.json')) {
        cachedSuppliers = (parsed as any[]).map(convertIndexItem);
      } else {
        cachedSuppliers = (parsed as Supplier[]).map(enrichSupplierCategory);
      }
      lastLoadTime = now;
      return cachedSuppliers;
    }
  } catch (err) {
    // Expected on Cloudflare Workers edge runtime
  }

  return cachedSuppliers || [];
}

/**
 * Fetch a single supplier by shop_id from Cloudflare D1 with instant fallback
 */
export async function getSupplierById(id: string, db?: any): Promise<Supplier | null> {
  const activeDb = db || (await getD1Database());
  if (activeDb) {
    try {
      const row = await activeDb.prepare("SELECT * FROM suppliers WHERE shop_id = ? LIMIT 1").bind(String(id)).first();
      if (row) {
        return enrichSupplierCategory(row as Supplier);
      }
    } catch (err) {
      console.error('[D1 Error] getSupplierById failed:', err);
    }
  }

  const all = getAllSuppliers();
  return all.find(s => String(s.shop_id) === String(id)) || null;
}

/**
 * Fetch neighboring/related suppliers in the same district for internal SEO linking
 */
export async function getRelatedSuppliers(supplier: Supplier, limit = 6, db?: any): Promise<Supplier[]> {
  const activeDb = db || (await getD1Database());
  if (activeDb) {
    try {
      // 1. Fast indexed probe: same district and same floor (uses idx_suppliers_dist_floor, 0 temp b-tree, reads exactly 'limit' rows)
      const targetDistrict = String(supplier.district || '1');
      const targetFloor = String(supplier.floor || '1');
      const targetId = String(supplier.shop_id);

      let { results } = await activeDb.prepare(`
        SELECT * FROM suppliers
        WHERE district = ? AND floor = ? AND shop_id != ? AND sample_products IS NOT NULL AND sample_products != ''
        LIMIT ?
      `).bind(targetDistrict, targetFloor, targetId, limit).all();

      // 2. If fewer than limit on same floor, fill from same district (uses idx_suppliers_district)
      if (!results || results.length < limit) {
        const remaining = limit - (results?.length || 0);
        const { results: fallbackResults } = await activeDb.prepare(`
          SELECT * FROM suppliers
          WHERE district = ? AND shop_id != ? AND sample_products IS NOT NULL AND sample_products != ''
          LIMIT ?
        `).bind(targetDistrict, targetId, remaining).all();

        results = [...(results || []), ...(fallbackResults || [])];
      }

      if (results && results.length > 0) {
        return (results as Supplier[]).map(enrichSupplierCategory);
      }
    } catch (err) {
      console.error('[D1 Error] getRelatedSuppliers failed:', err);
    }
  }

  const all = getAllSuppliers();
  return all
    .filter(s => String(s.district) === String(supplier.district) && String(s.shop_id) !== String(supplier.shop_id))
    .slice(0, limit);
}

export const MARKET_STATS_BASELINE: MarketStats = {
  totalSuppliers: 27706,
  unmaskedPhoneCount: 27677,
  phoneCoverageRate: '99.9',
  veteranSuppliers: 22691,
  byDistrict: {
    '1': 4966,
    '2': 5075,
    '3': 4041,
    '4': 5041,
    '5': 1851,
    '6': 5501,
    '7': 1231,
    '60': 0
  }
};

/**
 * Fetch live market directory statistics from Cloudflare D1 (instant baseline fallback)
 */
export async function getStats(_db?: any): Promise<MarketStats> {
  return MARKET_STATS_BASELINE;
}

const FEATURED_SHOP_IDS = [
  '6136678', '6136871', '6335273', '6210903',
  '6201842', '6136733', '6201910', '6148269',
  '6136652', '6136888', '6201933', '6148301'
];

/**
 * Fetch featured suppliers for homepage from Cloudflare D1
 */
export async function getFeaturedSuppliers(count = 8, db?: any): Promise<Supplier[]> {
  const now = Date.now();
  if (cachedFeatured && cachedFeatured.length >= count && (now - lastFeaturedTime < FEATURED_CACHE_TTL)) {
    return cachedFeatured.slice(0, count);
  }

  const targetIds = FEATURED_SHOP_IDS.slice(0, count);
  const activeDb = db || (await getD1Database());
  if (activeDb) {
    try {
      const placeholders = targetIds.map(() => '?').join(',');
      const { results } = await activeDb.prepare(`
        SELECT * FROM suppliers 
        WHERE shop_id IN (${placeholders})
      `).bind(...targetIds).all();

      if (results && results.length > 0) {
        cachedFeatured = (results as Supplier[]).map(enrichSupplierCategory);
        lastFeaturedTime = now;
        return cachedFeatured;
      }
    } catch (err) {
      console.error('[D1 Error] getFeaturedSuppliers failed:', err);
    }
  }

  return getAllSuppliers().slice(0, count);
}

/**
 * Paginated search and filter query against Cloudflare D1
 */
export async function getSuppliersPaginated(options: {
  district?: string;
  query?: string;
  isFactory?: boolean;
  page?: number;
  pageSize?: number;
  db?: any;
}): Promise<{
  suppliers: Supplier[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const page = Math.max(1, options.page || 1);
  const pageSize = Math.min(100, Math.max(1, options.pageSize || 24));
  const offset = (page - 1) * pageSize;

  const activeDb = options.db || (await getD1Database());
  if (activeDb) {
    try {
      const conditions: string[] = [];
      const params: any[] = [];

      if (options.district) {
        conditions.push("district = ?");
        params.push(options.district);
      }
      if (options.isFactory) {
        conditions.push("is_direct_factory = 'Yes'");
      }
      if (options.query) {
        const term = `%${options.query}%`;
        const zhCategoryTerms = getMatchingChineseCategoryTerms(options.query);
        const subConditions = [
          "clean_name LIKE ?",
          "company_name LIKE ?",
          "booth_no LIKE ?",
          "chinese_official_category LIKE ?",
          "sample_products LIKE ?"
        ];
        params.push(term, term, term, term, term);
        for (const zhTerm of zhCategoryTerms) {
          subConditions.push("chinese_official_category LIKE ?");
          params.push(`%${zhTerm}%`);
        }
        conditions.push(`(${subConditions.join(" OR ")})`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const countQuery = `SELECT COUNT(*) as count FROM suppliers ${whereClause}`;
      const countRow = await activeDb.prepare(countQuery).bind(...params).first();
      const total = Number(countRow?.count || 0);

      const dataQuery = `SELECT * FROM suppliers ${whereClause} ORDER BY shop_id ASC LIMIT ? OFFSET ?`;
      const { results } = await activeDb.prepare(dataQuery).bind(...params, pageSize, offset).all();

      return {
        suppliers: ((results || []) as Supplier[]).map(enrichSupplierCategory),
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1
      };
    } catch (err) {
      console.error('[D1 Error] getSuppliersPaginated failed:', err);
    }
  }

  let all = getAllSuppliers();
  if (options.district) {
    all = all.filter(s => s.district === options.district);
  }
  if (options.isFactory) {
    all = all.filter(s => s.is_direct_factory === 'Yes');
  }
  if (options.query) {
    const q = options.query.trim().toLowerCase();
    const zhCategoryTerms = getMatchingChineseCategoryTerms(q);
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const shortWordRegex = q.length <= 3 ? new RegExp(`\\b${escaped}s?\\b`, 'i') : null;
    all = all.filter(s => {
      const baseText = `${s.name} ${s.clean_name} ${s.company_name || ''} ${s.booth_no} ${s.sample_products}`.toLowerCase();
      if (shortWordRegex) {
        if (shortWordRegex.test(baseText) || shortWordRegex.test(s.english_category || '')) return true;
      } else {
        const fullText = `${baseText} ${s.english_category || ''} ${s.chinese_official_category || ''}`.toLowerCase();
        if (fullText.includes(q)) return true;
      }
      if (zhCategoryTerms.length > 0 && s.chinese_official_category) {
        return zhCategoryTerms.some(zh => s.chinese_official_category.includes(zh));
      }
      return false;
    });
  }

  const total = all.length;
  const slice = all.slice(offset, offset + pageSize);

  return {
    suppliers: slice,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize) || 1
  };
}

/**
 * Floor-by-floor statistics query across all wholesale markets
 */
export async function getFloorStats(db?: any): Promise<Record<string, Record<number, number>>> {
  const stats: Record<string, Record<number, number>> = {
    'district-1': {},
    'district-2': {},
    'district-3': {},
    'district-4': {},
    'district-5': {},
    'huangyuan': {}
  };

  const activeDb = db || (await getD1Database());
  if (activeDb) {
    try {
      const { results } = await activeDb.prepare("SELECT district, floor, COUNT(*) as count FROM suppliers GROUP BY district, floor").all();
      for (const row of (results || [])) {
        const d = String(row.district || '1');
        const f = parseInt(row.floor || '1', 10);
        if (!isNaN(f)) {
          const key = d === '6' ? 'huangyuan' : `district-${d}`;
          if (stats[key]) {
            stats[key][f] = Number(row.count || 0);
          }
        }
      }
      return stats;
    } catch (err) {
      console.error('[D1 Error] getFloorStats failed:', err);
    }
  }

  return stats;
}
