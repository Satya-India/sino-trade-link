function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\0]+/g, ' ').trim().slice(0, maxLen);
}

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

const FORBIDDEN_PII_FIELDS = [
  'phone',
  'buyer_phone',
  'whatsapp_number',
  'email',
  'buyer_email',
  'name',
  'buyer_name',
  'message',
  'wa_message',
  'ip',
  'raw_ip',
  'ip_address',
  'user_agent',
  'fingerprint',
  'token',
  'authorization',
];

const tableReady = new WeakSet<object>();

export interface WhatsAppTrackingFlags {
  trackingEnabled: boolean;
  referenceEnabled: boolean;
  requireConsent: boolean;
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

  return {
    trackingEnabled: enabledVal === 'true',
    referenceEnabled: enabledVal === 'true' && referenceVal === 'true',
    requireConsent: consentVal !== 'false',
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

export function sanitizeSearchKeyword(raw: unknown): string {
  const clean = cleanSingleLine(raw, 80);
  if (!clean) return '';
  // Guard against accidentally copied email addresses or phone numbers in search inputs
  if (clean.includes('@') || /\d{7,}/.test(clean.replace(/[\s()-]/g, ''))) {
    return '';
  }
  return clean;
}

function sanitizeOptionalSlug(raw: unknown, maxLen: number): string | null {
  if (raw === undefined || raw === null || raw === '') return '';
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > maxLen || !/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

export function validateWhatsAppClickPayload(
  raw: Record<string, unknown>
): { ok: true; data: SanitizedWhatsAppClick } | { ok: false; error: string } {
  for (const key of FORBIDDEN_PII_FIELDS) {
    if (key in raw && raw[key] !== undefined && raw[key] !== null && raw[key] !== '') {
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

  const supplierId = sanitizeOptionalSlug(raw.supplier_id, 32);
  if (supplierId === null) return { ok: false, error: 'Invalid supplier_id.' };

  const productCategory = sanitizeOptionalSlug(raw.product_category, 80);
  if (productCategory === null) return { ok: false, error: 'Invalid product_category.' };

  const countryCorridor = sanitizeOptionalSlug(raw.country_corridor, 64);
  if (countryCorridor === null) return { ok: false, error: 'Invalid country_corridor.' };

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
      searchKeyword: sanitizeSearchKeyword(raw.search_keyword),
      supplierId,
      productCategory,
      countryCorridor,
      trafficSource: sanitizeTrafficSource(raw.traffic_source),
      channel: 'website_whatsapp',
      status: 'WhatsApp Clicked',
      consentGranted: raw.consent_granted === true,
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
