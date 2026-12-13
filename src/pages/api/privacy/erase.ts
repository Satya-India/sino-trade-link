import type { APIRoute } from 'astro';
import { getD1Database } from '../../../lib/data';
import { sha256Hex } from '../../../lib/idempotency';
import { ensureUserConsentsTable } from '../../../lib/legal';
import { cleanSingleLine, enforcePublicRateLimit, readBoundedJson } from '../../../lib/rate-limit';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, private',
  'X-Content-Type-Options': 'nosniff'
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  try {
    const rl = await enforcePublicRateLimit(request, locals, {
      scope: 'public_privacy_erase',
      windowSeconds: 600,
      maxRequests: 10
    });
    if (!rl.allowed) {
      return new Response(
        JSON.stringify({ success: false, error: 'Too many erasure requests. Please wait a few minutes and try again.' }),
        { status: 429, headers: { ...JSON_HEADERS, 'Retry-After': String(rl.retryAfter) } }
      );
    }

    const parsed = await readBoundedJson(request, 8192);
    if (!parsed.ok) {
      return new Response(JSON.stringify({ success: false, error: parsed.error }), {
        status: parsed.status,
        headers: JSON_HEADERS
      });
    }

    const body = parsed.data;
    const email = cleanSingleLine(body.email ?? body.buyer_email, 254).toLowerCase();
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,63}$/i;
    if (!email || !emailRegex.test(email)) {
      return new Response(JSON.stringify({ success: false, error: 'Please provide a valid email address.' }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }

    const inquiryId = cleanSingleLine(body.inquiry_id, 64);
    if (inquiryId && !/^[A-Za-z0-9_-]{8,64}$/.test(inquiryId)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid inquiry reference format.' }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }

    const db = await getD1Database();
    if (!db) {
      return new Response(
        JSON.stringify({ success: false, error: 'Database is temporarily unavailable.' }),
        { status: 503, headers: JSON_HEADERS }
      );
    }

    await ensureUserConsentsTable(db);

    const matchingQuery = inquiryId
      ? db.prepare('SELECT id FROM inquiries WHERE lower(buyer_email) = ? AND id = ?').bind(email, inquiryId)
      : db.prepare('SELECT id FROM inquiries WHERE lower(buyer_email) = ?').bind(email);

    const { results: matchedInquiries } = await matchingQuery.all<{ id: string }>().catch(() => ({ results: [] }));
    const ids = (matchedInquiries || []).map((r: { id: string }) => r.id).filter(Boolean);

    const anonymizedSubject = `erased:${(await sha256Hex(email)).slice(0, 24)}`;
    const statements: any[] = [];

    if (ids.length > 0) {
      await db.prepare(`CREATE TABLE IF NOT EXISTS inquiry_idempotency (
        idempotency_key TEXT PRIMARY KEY,
        inquiry_id TEXT NOT NULL,
        request_hash TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`).run();

      const marks = ids.map(() => '?').join(',');
      statements.push(
        db.prepare(`DELETE FROM inquiry_idempotency WHERE inquiry_id IN (${marks})`).bind(...ids),
        db.prepare(`DELETE FROM inquiries WHERE id IN (${marks})`).bind(...ids)
      );
    }

    statements.push(
      db.prepare(
        `UPDATE user_consents
         SET user_or_subject_id = ?, user_agent = ''
         WHERE lower(user_or_subject_id) = ?`
      ).bind(anonymizedSubject, email)
    );

    const batchResults = await db.batch(statements);
    const consentChanges = Number(batchResults[batchResults.length - 1]?.meta?.changes ?? 0);

    return new Response(
      JSON.stringify({
        success: true,
        erased_inquiries: ids.length,
        anonymized_consents: consentChanges,
        message: 'Any inquiry PII and consent identifiers matching this email have been permanently erased.'
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    console.error('[API Error] /api/privacy/erase failed:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'An unexpected error occurred while processing the erasure request.' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};
