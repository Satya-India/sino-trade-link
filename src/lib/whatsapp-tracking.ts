import { CATEGORY_HUBS } from './categories';
import { COUNTRIES } from './countries';
import { CHINESE_CATEGORY_MAP, LOCALIZED_CATEGORY_TERMS } from './i18n';

export const WA_CLICK_RETENTION_DAYS = 90;
export const WA_CLICK_RETENTION_SECONDS = WA_CLICK_RETENTION_DAYS * 86_400;
export const WA_TRACKING_MAX_BODY_BYTES = 2048;
export const WA_REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export const WA_ALLOWED_LOCALES = new Set(['en', 'es', 'pt', 'fr', 'de', 'ar', 'ru', 'it']);

export const WA_CTA_SOURCES = new Set([
  'home_hero',
  'directory_banner',
  'supplier_card',
  'supplier_detail_hero',
  'supplier_detail_sidebar',
  'supplier_detail_freight',
  'category_hero',
  'district_hero',
  'country_corridor',
  'countries_hub',
  'floating_widget',
  'rfq_modal_direct',
  'rfq_modal_post_submit',
  'contact_page',
  'about_page',
  'how_it_works',
  'market_map',
  'sourcing_guide_freight',
  'footer',
  'other_public',
]);

export const VALID_CATEGORY_SLUGS = new Set(CATEGORY_HUBS.map((c) => c.slug));
export const VALID_COUNTRY_CORRIDOR_SLUGS = new Set(COUNTRIES.map((c) => c.slug));

const ALLOWED_PAYLOAD_KEYS = new Set([
  'event_id',
  'reference_id',
  'source_page',
  'cta_source',
  'locale',
  'search_keyword',
  'supplier_id',
  'product_category',
  'country_corridor',
  'traffic_source',
  'consent_granted',
  'consent_withdrawn',
]);

const GENERIC_NON_PRODUCT_WORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'all',
  'other',
  'general',
  'daily',
  'items',
  'goods',
  'products',
  'product',
  'supplies',
  'supply',
  'parts',
  'materials',
  'accessories',
  'accessory',
  'equipment',
  'merchandise',
  'wholesale',
  'home',
  'mens',
  'men',
  'womens',
  'women',
  'kids',
  'children',
  'childrens',
  'adult',
  'use',
  'care',
  'industry',
  'industrial',
  'personal',
  'small',
  'mini',
  'manual',
  'custom',
  'new',
  'hot',
]);

const SUPPLEMENTAL_RECOGNIZED_KEYWORDS = [
  'toy',
  'toys',
  'plush',
  'plush toys',
  'hardware',
  'kitchen',
  'kitchenware',
  'jewelry',
  'socks',
  'textile',
  'textiles',
  'bedding',
  'watches',
  'watch',
  'shoes',
  'footwear',
  'electronics',
  'lighting',
  'led',
  'led lighting',
  'cosmetics',
  'beauty',
  'stationery',
  'sports',
  'outdoor',
  'bags',
  'luggage',
  'eyewear',
  'glasses',
  'pet',
  'pets',
  'auto',
  'automotive',
  'crafts',
  'gifts',
  'furniture',
  'appliances',
  'machinery',
  'packaging',
  'fitness',
  'fitness balls',
  'flowers',
  'hair',
  'apparel',
  'clothing',
  'hats',
  'belts',
  'curtains',
  'curtain',
];

function normalizeKeywordKey(val: string): string {
  return val
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[\r\n\t\0]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildRecognizedSearchKeywords(): Map<string, string> {
  const map = new Map<string, string>();
  const register = (raw: string, canonical?: string) => {
    const key = normalizeKeywordKey(raw);
    if (!key || key.length < 2 || key.length > 80) return;
    if (GENERIC_NON_PRODUCT_WORDS.has(key)) return;
    if (/^\d+$/.test(key)) return;
    if (!map.has(key)) {
      map.set(key, (canonical || key).slice(0, 80));
    }
  };

  for (const hub of CATEGORY_HUBS) {
    register(hub.searchQuery);
    register(hub.slug.replace(/-/g, ' '), hub.shortName.toLowerCase());
    register(hub.shortName);
    const zhLabel = hub.chineseCategory.split('(')[0]?.trim();
    if (zhLabel) register(zhLabel, hub.searchQuery);
    for (const part of hub.shortName.split(/[&,/\s]+/)) {
      if (part.length >= 3) register(part);
    }
  }

  for (const [zh, en] of Object.entries(CHINESE_CATEGORY_MAP)) {
    register(zh, en.toLowerCase());
    register(en);
    for (const part of en.split(/[&,/\s]+/)) {
      if (part.length >= 3) register(part);
    }
  }

  for (const terms of Object.values(LOCALIZED_CATEGORY_TERMS)) {
    for (const [en, localized] of Object.entries(terms)) {
      register(localized, en.toLowerCase());
    }
  }

  for (const kw of SUPPLEMENTAL_RECOGNIZED_KEYWORDS) {
    register(kw);
  }

  return map;
}

const RECOGNIZED_SEARCH_KEYWORDS = buildRecognizedSearchKeywords();

const tableReady = new WeakSet<object>();

export interface WhatsAppTrackingFlags {
  trackingEnabled: boolean;
  referenceEnabled: boolean;
  requireConsent: boolean;
  cleanupEnabled: boolean;
}

export interface SanitizedWhatsAppClick {
  eventId: string;
  referenceId: string;
  sourcePage: string;
  ctaSource: string;
  locale: string;
  searchKeyword: string;
  supplierId: string;
  productCategory: string;
  countryCorridor: string;
  trafficSource: string;
  channel: 'website_whatsapp';
  status: 'WhatsApp Clicked';
  consentGranted: boolean;
  consentWithdrawn: boolean;
}

function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLen);
}

function readEnvFlag(env: Record<string, unknown> | undefined, key: string): string | undefined {
  const fromEnv = env?.[key];
  if (typeof fromEnv === 'string') return fromEnv.trim();
  if (typeof process !== 'undefined' && process?.env && typeof process.env[key] === 'string') {
    return process.env[key]!.trim();
  }
  return undefined;
}

export function resolveWhatsAppTrackingFlags(env?: Record<string, unknown>): WhatsAppTrackingFlags {
  const enabledVal = readEnvFlag(env, 'PUBLIC_WA_TRACKING_ENABLED');
  const referenceVal = readEnvFlag(env, 'PUBLIC_WA_REFERENCE_ENABLED');
  const consentVal = readEnvFlag(env, 'PUBLIC_WA_TRACKING_REQUIRE_CONSENT');
  const cleanupVal = readEnvFlag(env, 'PUBLIC_WA_CLEANUP_ENABLED');

  return {
    trackingEnabled: enabledVal === 'true',
    referenceEnabled: enabledVal === 'true' && referenceVal === 'true',
    requireConsent: consentVal !== 'false',
    cleanupEnabled: cleanupVal === 'true',
  };
}

export function generateWhatsAppReferenceId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let out = 'STL-';
  for (let i = 0; i < 8; i++) {
    out += WA_REFERENCE_ALPHABET[bytes[i] % WA_REFERENCE_ALPHABET.length];
  }
  return out;
}

export function sanitizeWhatsAppPagePath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500 || /[\r\n\0]/.test(trimmed)) return null;
  try {
    const parsed = trimmed.startsWith('/')
      ? new URL(trimmed, 'https://sinotradelink.com')
      : new URL(trimmed);
    if (!parsed.pathname.startsWith('/')) return null;
    const clean = parsed.pathname.slice(0, 200);
    if (!clean.startsWith('/') || clean.includes('..')) return null;
    return clean;
  } catch {
    return null;
  }
}

export function sanitizeTrafficSource(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500 || /[\r\n\0]/.test(trimmed)) return '';
  try {
    const parsed = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'sinotradelink.com' || host.endsWith('.sinotradelink.com') || host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
    if (!/^[a-z0-9.-]{1,100}$/.test(host) || !host.includes('.')) return '';
    return host;
  } catch {
    return '';
  }
}

/**
 * Strictly classify search keywords against the static sourcing catalog allowlist.
 * Any unrecognized free-text query (including names, emails, phones, or company strings)
 * is omitted ('') so arbitrary personal information is never persisted.
 */
export function classifyRecognizedSearchKeyword(raw: unknown): string {
  const clean = cleanSingleLine(raw, 80);
  if (!clean) return '';
  if (clean.includes('@') || /\d{5,}/.test(clean.replace(/[\s()-]/g, ''))) {
    return '';
  }
  const normalized = normalizeKeywordKey(clean);
  if (!normalized) return '';
  return RECOGNIZED_SEARCH_KEYWORDS.get(normalized) ?? '';
}

export function validateWhatsAppClickPayload(
  raw: Record<string, unknown>
): { ok: true; data: SanitizedWhatsAppClick } | { ok: false; error: string } {
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_PAYLOAD_KEYS.has(key)) {
      return { ok: false, error: `Unsupported field: ${key}.` };
    }
  }

  const eventId = typeof raw.event_id === 'string' ? raw.event_id.trim() : '';
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(eventId)) {
    return { ok: false, error: 'Invalid event_id.' };
  }

  let referenceId = typeof raw.reference_id === 'string' ? raw.reference_id.trim().toUpperCase() : '';
  if (!referenceId) {
    referenceId = generateWhatsAppReferenceId();
  } else if (!/^STL-[A-Z0-9]{6,12}$/.test(referenceId)) {
    return { ok: false, error: 'Invalid reference_id.' };
  }

  const sourcePage = sanitizeWhatsAppPagePath(raw.source_page);
  if (!sourcePage) {
    return { ok: false, error: 'Invalid source_page.' };
  }

  const ctaSource = typeof raw.cta_source === 'string' ? raw.cta_source.trim() : '';
  if (!WA_CTA_SOURCES.has(ctaSource)) {
    return { ok: false, error: 'Invalid cta_source.' };
  }

  const rawLocale = typeof raw.locale === 'string' ? raw.locale.trim().toLowerCase() : 'en';
  if (!WA_ALLOWED_LOCALES.has(rawLocale)) {
    return { ok: false, error: 'Invalid locale.' };
  }

  if (raw.search_keyword !== undefined && raw.search_keyword !== null && typeof raw.search_keyword !== 'string') {
    return { ok: false, error: 'Invalid search_keyword.' };
  }

  let supplierId = '';
  if (raw.supplier_id !== undefined && raw.supplier_id !== null && raw.supplier_id !== '') {
    if (typeof raw.supplier_id !== 'string') return { ok: false, error: 'Invalid supplier_id.' };
    const trimmed = raw.supplier_id.trim();
    if (trimmed && !/^\d{1,16}$/.test(trimmed)) {
      return { ok: false, error: 'Invalid supplier_id.' };
    }
    supplierId = trimmed;
  }

  let productCategory = '';
  if (raw.product_category !== undefined && raw.product_category !== null && raw.product_category !== '') {
    if (typeof raw.product_category !== 'string') return { ok: false, error: 'Invalid product_category.' };
    const trimmed = raw.product_category.trim();
    if (trimmed && !VALID_CATEGORY_SLUGS.has(trimmed)) {
      return { ok: false, error: 'Invalid product_category.' };
    }
    productCategory = trimmed;
  }

  let countryCorridor = '';
  if (raw.country_corridor !== undefined && raw.country_corridor !== null && raw.country_corridor !== '') {
    if (typeof raw.country_corridor !== 'string') return { ok: false, error: 'Invalid country_corridor.' };
    const trimmed = raw.country_corridor.trim();
    if (trimmed && !VALID_COUNTRY_CORRIDOR_SLUGS.has(trimmed)) {
      return { ok: false, error: 'Invalid country_corridor.' };
    }
    countryCorridor = trimmed;
  }

  if (raw.traffic_source !== undefined && raw.traffic_source !== null && typeof raw.traffic_source !== 'string') {
    return { ok: false, error: 'Invalid traffic_source.' };
  }

  return {
    ok: true,
    data: {
      eventId,
      referenceId,
      sourcePage,
      ctaSource,
      locale: rawLocale,
      searchKeyword: classifyRecognizedSearchKeyword(raw.search_keyword),
      supplierId,
      productCategory,
      countryCorridor,
      trafficSource: sanitizeTrafficSource(raw.traffic_source),
      channel: 'website_whatsapp',
      status: 'WhatsApp Clicked',
      consentGranted: raw.consent_granted === true,
      consentWithdrawn: raw.consent_withdrawn === true,
    },
  };
}

export async function ensureWhatsAppClicksTable(db: any): Promise<void> {
  if (!db || tableReady.has(db)) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS whatsapp_clicks (
      event_id TEXT PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      clicked_at INTEGER NOT NULL DEFAULT (unixepoch()),
      expires_at INTEGER NOT NULL,
      source_page TEXT NOT NULL,
      cta_source TEXT NOT NULL,
      locale TEXT NOT NULL DEFAULT 'en',
      search_keyword TEXT NOT NULL DEFAULT '',
      supplier_id TEXT NOT NULL DEFAULT '',
      product_category TEXT NOT NULL DEFAULT '',
      country_corridor TEXT NOT NULL DEFAULT '',
      traffic_source TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT 'website_whatsapp',
      status TEXT NOT NULL DEFAULT 'WhatsApp Clicked'
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_clicked_at ON whatsapp_clicks(clicked_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_expires_at ON whatsapp_clicks(expires_at)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_cta_source ON whatsapp_clicks(cta_source, clicked_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_supplier_id ON whatsapp_clicks(supplier_id, clicked_at DESC)`),
  ]);
  tableReady.add(db);
}

export async function recordWhatsAppClick(
  db: any,
  click: SanitizedWhatsAppClick,
  nowSec = Math.floor(Date.now() / 1000)
): Promise<{ status: 'inserted' | 'deduplicated'; eventId: string; referenceId: string; expiresAt: number }> {
  await ensureWhatsAppClicksTable(db);
  const expiresAt = nowSec + WA_CLICK_RETENTION_SECONDS;

  const insertResult = await db
    .prepare(
      `INSERT INTO whatsapp_clicks (
        event_id, reference_id, clicked_at, expires_at, source_page, cta_source,
        locale, search_keyword, supplier_id, product_category, country_corridor,
        traffic_source, channel, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(event_id) DO NOTHING`
    )
    .bind(
      click.eventId,
      click.referenceId,
      nowSec,
      expiresAt,
      click.sourcePage,
      click.ctaSource,
      click.locale,
      click.searchKeyword,
      click.supplierId,
      click.productCategory,
      click.countryCorridor,
      click.trafficSource,
      click.channel,
      click.status
    )
    .run();

  const changes = Number(insertResult?.meta?.changes ?? 0);
  if (changes > 0) {
    return { status: 'inserted', eventId: click.eventId, referenceId: click.referenceId, expiresAt };
  }

  const existing = (await db
    .prepare(`SELECT event_id, reference_id, expires_at FROM whatsapp_clicks WHERE event_id = ? LIMIT 1`)
    .bind(click.eventId)
    .first()) as { event_id: string; reference_id: string; expires_at: number } | null;

  return {
    status: 'deduplicated',
    eventId: existing?.event_id || click.eventId,
    referenceId: existing?.reference_id || click.referenceId,
    expiresAt: existing?.expires_at || expiresAt,
  };
}

export async function purgeExpiredWhatsAppClicks(
  db: any,
  nowSec = Math.floor(Date.now() / 1000),
  batchLimit = 200
): Promise<number> {
  if (!db) return 0;
  await ensureWhatsAppClicksTable(db);
  const safeLimit = Math.max(1, Math.min(1000, Math.floor(batchLimit)));
  const res = await db
    .prepare(
      `DELETE FROM whatsapp_clicks
       WHERE event_id IN (
         SELECT event_id FROM whatsapp_clicks
         WHERE expires_at <= ?
         LIMIT ?
       )`
    )
    .bind(nowSec, safeLimit)
    .run();
  return Number(res?.meta?.changes ?? 0);
}

export async function purgeAllExpiredWhatsAppClicks(
  db: any,
  nowSec = Math.floor(Date.now() / 1000),
  opts: { batchLimit?: number; maxBatches?: number } = {}
): Promise<{ deleted: number; batches: number }> {
  if (!db) return { deleted: 0, batches: 0 };
  const batchLimit = Math.max(1, Math.min(500, Math.floor(opts.batchLimit ?? 200)));
  const maxBatches = Math.max(1, Math.min(100, Math.floor(opts.maxBatches ?? 25)));
  let totalDeleted = 0;
  let batches = 0;

  while (batches < maxBatches) {
    const deleted = await purgeExpiredWhatsAppClicks(db, nowSec, batchLimit);
    batches += 1;
    totalDeleted += deleted;
    if (deleted < batchLimit) break;
  }

  return { deleted: totalDeleted, batches };
}

export async function runScheduledWhatsAppRetentionCleanup(
  env: Record<string, unknown> | undefined,
  nowSec = Math.floor(Date.now() / 1000)
): Promise<{ executed: boolean; reason?: string; deleted: number; batches: number }> {
  const flags = resolveWhatsAppTrackingFlags(env);
  if (!flags.cleanupEnabled) {
    return { executed: false, reason: 'cleanup_disabled', deleted: 0, batches: 0 };
  }
  const db = env?.DB;
  if (!db) {
    return { executed: false, reason: 'db_unavailable', deleted: 0, batches: 0 };
  }
  const result = await purgeAllExpiredWhatsAppClicks(db, nowSec);
  console.info(JSON.stringify({ event: 'wa_retention_cleanup', deleted: result.deleted, batches: result.batches }));
  return { executed: true, ...result };
}

/**
 * Phase 4 helper contract: exclude expired records (expires_at <= nowSec) on all admin reads
 * and filter strictly to channel = 'website_whatsapp' so CHATBOT_DB.handover_clicks remain distinct.
 */
export async function queryActiveWebsiteWhatsAppClicks(
  db: any,
  opts: {
    nowSec?: number;
    referenceId?: string;
    ctaSource?: string;
    locale?: string;
    limit?: number;
  } = {}
): Promise<Record<string, unknown>[]> {
  if (!db) return [];
  await ensureWhatsAppClicksTable(db);
  const nowSec = opts.nowSec ?? Math.floor(Date.now() / 1000);
  const clauses = ["channel = 'website_whatsapp'", 'expires_at > ?'];
  const params: unknown[] = [nowSec];

  if (opts.referenceId) {
    clauses.push('reference_id = ?');
    params.push(opts.referenceId.trim().toUpperCase());
  }
  if (opts.ctaSource && WA_CTA_SOURCES.has(opts.ctaSource)) {
    clauses.push('cta_source = ?');
    params.push(opts.ctaSource);
  }
  if (opts.locale && WA_ALLOWED_LOCALES.has(opts.locale)) {
    clauses.push('locale = ?');
    params.push(opts.locale);
  }

  const limit = Math.max(1, Math.min(200, Math.floor(opts.limit ?? 50)));
  params.push(limit);

  const res = await db
    .prepare(
      `SELECT event_id, reference_id, clicked_at, expires_at, source_page, cta_source,
              locale, search_keyword, supplier_id, product_category, country_corridor,
              traffic_source, channel, status
       FROM whatsapp_clicks
       WHERE ${clauses.join(' AND ')}
       ORDER BY clicked_at DESC
       LIMIT ?`
    )
    .bind(...params)
    .all();
  return Array.isArray(res?.results) ? res.results : [];
}
