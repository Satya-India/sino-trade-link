/**
 * Build-time git <lastmod> lookup and timestamp normalizer for XML sitemaps.
 * Avoids runtime `new Date()` churn across Cloudflare Worker responses.
 */

export const SITEMAP_LASTMOD: Record<string, string | undefined> =
  typeof __SITEMAP_LASTMOD__ !== 'undefined' && __SITEMAP_LASTMOD__ ? __SITEMAP_LASTMOD__ : {};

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
