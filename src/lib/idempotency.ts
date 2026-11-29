import { cleanSingleLine } from './rate-limit';

const idempotencyReady = new WeakSet<object>();

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function ensureIdempotencyTable(db: any) {
  if (idempotencyReady.has(db)) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS inquiry_idempotency (
      idempotency_key TEXT PRIMARY KEY,
      inquiry_id TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_inquiry_idempotency_created ON inquiry_idempotency(created_at)`)
  ]);
  idempotencyReady.add(db);
}

export async function resolveInquiryIdempotency(
  request: Request,
  body: Record<string, unknown>,
  payloadParts: unknown[]
): Promise<{ ok: true; effectiveIdemKey: string; requestHash: string } | { ok: false; status: number; error: string }> {
  const explicitKey = cleanSingleLine(
    request.headers.get('Idempotency-Key') || request.headers.get('X-Idempotency-Key') || body.idempotency_key,
    128
  );
  if (explicitKey && !/^[A-Za-z0-9._:-]{8,128}$/.test(explicitKey)) {
    return { ok: false, status: 400, error: 'Invalid idempotency key format.' };
  }
  const requestHash = await sha256Hex(JSON.stringify(payloadParts));
  const bucket10m = Math.floor(Date.now() / 600_000);
  const effectiveIdemKey = explicitKey
    ? `explicit:${explicitKey}`
    : `auto:${await sha256Hex(`${requestHash}:${bucket10m}`)}`;
  return { ok: true, effectiveIdemKey, requestHash };
}

export type PersistIdempotentResult =
  | { status: 'inserted'; inquiryId: string }
  | { status: 'deduplicated'; inquiryId: string }
  | { status: 'conflict' };

export async function persistInquiryWithIdempotency(
  db: any,
  opts: {
    effectiveIdemKey: string;
    requestHash: string;
    inquiryId: string;
    shopId: string;
    buyerName: string;
    buyerEmail: string;
    buyerCountry: string;
    message: string;
  }
): Promise<PersistIdempotentResult> {
  await ensureIdempotencyTable(db);

  const existing = await db
    .prepare(`SELECT inquiry_id, request_hash FROM inquiry_idempotency WHERE idempotency_key = ? LIMIT 1`)
    .bind(opts.effectiveIdemKey)
    .first<{ inquiry_id: string; request_hash: string }>();

  if (existing?.inquiry_id) {
    return existing.request_hash !== opts.requestHash
      ? { status: 'conflict' }
      : { status: 'deduplicated', inquiryId: existing.inquiry_id };
  }

  try {
    await db.batch([
      db.prepare(`INSERT INTO inquiry_idempotency (idempotency_key, inquiry_id, request_hash) VALUES (?, ?, ?)`)
        .bind(opts.effectiveIdemKey, opts.inquiryId, opts.requestHash),
      db.prepare(`
        INSERT INTO inquiries (id, shop_id, buyer_name, buyer_email, buyer_country, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'PENDING', CURRENT_TIMESTAMP)
      `).bind(opts.inquiryId, opts.shopId, opts.buyerName, opts.buyerEmail, opts.buyerCountry, opts.message)
    ]);
    return { status: 'inserted', inquiryId: opts.inquiryId };
  } catch (dbErr: any) {
    const errMsg = String(dbErr?.message || dbErr || '');
    if (/UNIQUE constraint failed:\s*inquiry_idempotency\.idempotency_key/i.test(errMsg)) {
      const raced = await db
        .prepare(`SELECT inquiry_id, request_hash FROM inquiry_idempotency WHERE idempotency_key = ? LIMIT 1`)
        .bind(opts.effectiveIdemKey)
        .first<{ inquiry_id: string; request_hash: string }>();
      if (raced?.inquiry_id) {
        return raced.request_hash !== opts.requestHash
          ? { status: 'conflict' }
          : { status: 'deduplicated', inquiryId: raced.inquiry_id };
      }
    }
    throw dbErr;
  }
}
