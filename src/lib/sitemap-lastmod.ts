/**
 * Build-time git <lastmod> lookup and timestamp normalizer for XML sitemaps.
 * Avoids runtime `new Date()` churn across Cloudflare Worker responses.
 */

/**
 * Verified baseline git timestamps used as safe fallback if CI builds from a
 * shallow clone (`--depth=1`), preventing HEAD-time churn across all routes.
 */
const BASELINE_LASTMOD: Record<string, string> = {
  home: '2026-12-14T17:11:16.000Z',
  directory: '2026-12-15T09:32:03.000Z',
  marketMap: '2026-12-14T17:11:16.000Z',
  sourcingGuide: '2026-12-14T17:21:13.000Z',
  countries: '2026-12-14T17:11:16.000Z',
  forSuppliers: '2026-12-14T17:11:16.000Z',
  about: '2026-12-14T17:11:16.000Z',
  howItWorks: '2026-12-14T17:11:16.000Z',
  contact: '2026-12-14T17:11:16.000Z',
  privacy: '2026-12-14T17:11:16.000Z',
  terms: '2026-12-14T17:11:16.000Z',
  refund: '2026-12-14T17:11:16.000Z',
  takedown: '2026-12-14T17:11:16.000Z',
  district: '2026-12-14T17:11:16.000Z',
  category: '2026-12-14T17:11:16.000Z',
  country: '2026-12-14T17:11:16.000Z',
  localeHome: '2026-12-14T17:11:16.000Z',
  localeDirectory: '2026-12-15T09:32:03.000Z',
  localeCountries: '2026-12-14T17:21:13.000Z',
  localeCountry: '2026-12-14T17:11:16.000Z',
  supplier: '2026-12-14T17:11:16.000Z',
};

const INJECTED_LASTMOD: Record<string, string | undefined> =
  typeof __SITEMAP_LASTMOD__ !== 'undefined' && __SITEMAP_LASTMOD__ ? __SITEMAP_LASTMOD__ : {};

export const SITEMAP_LASTMOD: Record<string, string | undefined> = {
  ...BASELINE_LASTMOD,
  ...Object.fromEntries(Object.entries(INJECTED_LASTMOD).filter(([, v]) => Boolean(v))),
};

/**
 * Normalize an ISO or SQLite UTC datetime ("YYYY-MM-DD HH:MM:SS") to UTC ISO 8601.
 */
export function normalizeLastmod(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = String(value).trim();
  if (!trimmed) return undefined;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)
    ? `${trimmed.replace(' ', 'T')}Z`
    : trimmed;
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
}

/**
 * Return the latest valid UTC ISO timestamp from the provided inputs.
 */
export function maxLastmod(...values: Array<string | null | undefined>): string | undefined {
  let maxMs = -Infinity;
  for (const val of values) {
    const iso = normalizeLastmod(val);
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (ms > maxMs) maxMs = ms;
  }
  return maxMs > -Infinity ? new Date(maxMs).toISOString() : undefined;
}

export function renderLastmodLine(value?: string | null): string {
  const iso = normalizeLastmod(value);
  return iso ? `\n    <lastmod>${iso}</lastmod>` : '';
}
