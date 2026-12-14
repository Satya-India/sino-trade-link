import type { APIRoute } from 'astro';
// @ts-ignore Cloudflare Workers runtime binding module
import { env as cfEnv } from 'cloudflare:workers';
import { getD1Database } from '../../../lib/data';
import { enforcePublicRateLimit } from '../../../lib/rate-limit';
import {
  WA_TRACKING_MAX_BODY_BYTES,
  purgeExpiredWhatsAppClicks,
  recordWhatsAppClick,
  resolveWhatsAppTrackingFlags,
  validateWhatsAppClickPayload,
} from '../../../lib/whatsapp-tracking';

export const prerender = false;

const PRIVATE_JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};

const PROD_ALLOWED_ORIGINS = new Set(['https://sinotradelink.com']);
const DEV_ALLOWED_ORIGINS = new Set([
  'https://sinotradelink.com',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
]);

function jsonRes(body: Record<string, unknown>, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: extraHeaders ? { ...PRIVATE_JSON_HEADERS, ...extraHeaders } : PRIVATE_JSON_HEADERS,
  });
}

function isSameOriginClickRequest(request: Request): boolean {
  const secFetchSite = request.headers.get('Sec-Fetch-Site')?.trim().toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin') {
    return false;
  }

  let requestHost = '';
  try {
    requestHost = new URL(request.url).hostname;
  } catch {
    return false;
  }
  const isLocal = requestHost === 'localhost' || requestHost === '127.0.0.1';
  const allowedOrigins = isLocal ? DEV_ALLOWED_ORIGINS : PROD_ALLOWED_ORIGINS;

  const origin = request.headers.get('Origin')?.trim();
  if (origin) {
    return allowedOrigins.has(origin);
  }

  const referer = request.headers.get('Referer')?.trim();
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return false;
}

async function readTrackingJson(
  request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
    return { ok: false, status: 415, error: 'Unsupported Media Type.' };
  }

  const reader = request.body?.getReader();
  if (!reader) return { ok: false, status: 400, error: 'Empty request body.' };

  const decoder = new TextDecoder();
  let total = 0;
  const chunks: string[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > WA_TRACKING_MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, status: 413, error: 'Payload too large.' };
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
  } catch {
    await reader.cancel().catch(() => undefined);
    return { ok: false, status: 400, error: 'Unable to read request body.' };
  }

  try {
    const parsed = JSON.parse(chunks.join(''));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Invalid JSON request body.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }
}

export const POST: APIRoute = async ({ request, locals }) => {
  const envObj = (cfEnv || {}) as Record<string, unknown>;
  const flags = resolveWhatsAppTrackingFlags(envObj);

  if (!flags.trackingEnabled) {
    return jsonRes({ ok: true, active: false, recorded: false }, 202);
  }

  if (!isSameOriginClickRequest(request)) {
    return jsonRes({ ok: false, error: 'Same-origin request required.' }, 403);
  }

  const parsed = await readTrackingJson(request);
  if (!parsed.ok) {
    return jsonRes({ ok: false, error: parsed.error }, parsed.status);
  }

  const validated = validateWhatsAppClickPayload(parsed.data);
  if (!validated.ok) {
    return jsonRes({ ok: false, error: validated.error }, 400);
  }

  if (request.headers.get('Sec-GPC')?.trim() === '1') {
    return jsonRes({ ok: true, active: true, recorded: false, reason: 'gpc_respected' }, 202);
  }

  if (flags.requireConsent && !validated.data.consentGranted) {
    return jsonRes({ ok: true, active: true, recorded: false, reason: 'consent_required' }, 202);
  }

  const rl = await enforcePublicRateLimit(request, locals, {
    scope: 'public_wa_click',
    windowSeconds: 60,
    maxRequests: 25,
    requireD1: true,
  });
  if (!rl.allowed) {
    return jsonRes(
      { ok: false, error: rl.unavailable ? 'Tracking storage temporarily unavailable.' : 'Too many requests.' },
      rl.unavailable ? 503 : 429,
      { 'Retry-After': String(rl.retryAfter) }
    );
  }

  const db = envObj.DB ?? (await getD1Database());
  if (!db) {
    return jsonRes({ ok: false, error: 'Database unavailable.' }, 503);
  }

  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const saved = await recordWhatsAppClick(db, validated.data, nowSec);

    // Opportunistic batched purge of expired 90-day rows without adding a standalone Cron service
    const cleanupPromise = purgeExpiredWhatsAppClicks(db, nowSec, 100).catch((err) => {
      console.warn('[WA Tracking Retention Purge Warn]:', err);
    });
    const cfCtx = (locals as any)?.cfContext;
    if (cfCtx && typeof cfCtx.waitUntil === 'function') {
      cfCtx.waitUntil(cleanupPromise);
    } else {
      await cleanupPromise;
    }

    return jsonRes(
      {
        ok: true,
        active: true,
        recorded: saved.status === 'inserted',
        deduplicated: saved.status === 'deduplicated',
        event_id: saved.eventId,
        reference_id: saved.referenceId,
      },
      saved.status === 'inserted' ? 201 : 200
    );
  } catch (err: any) {
    const errMsg = String(err?.message || err || '');
    console.error('[WA Tracking D1 Failure]:', errMsg);
    return jsonRes({ ok: false, error: 'Failed to record click event.' }, 503);
  }
};

export const ALL: APIRoute = async () => {
  return jsonRes({ ok: false, error: 'Method not allowed.' }, 405, { Allow: 'POST' });
};
