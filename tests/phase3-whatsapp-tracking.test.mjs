import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import {
  WA_CLICK_RETENTION_SECONDS,
  generateWhatsAppReferenceId,
  sanitizeSearchKeyword,
  sanitizeTrafficSource,
  sanitizeWhatsAppPagePath,
} from '../src/lib/whatsapp-tracking.ts';
import {
  appendReferenceToWhatsAppUrl,
  emitWhatsAppTrackingEvent,
  handleWhatsAppNavigationEvent,
  isChatbotHandoverElement,
} from '../src/lib/wa-client.ts';

function createD1SqliteMock() {
  const sqlite = new DatabaseSync(':memory:');
  const migrationSql = readFileSync(
    new URL('../migrations/0002_phase3_whatsapp_clicks.sql', import.meta.url),
    'utf8'
  );
  sqlite.exec(migrationSql);
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      shop_id TEXT,
      buyer_name TEXT
    );
    CREATE TABLE IF NOT EXISTS user_consents (
      id TEXT PRIMARY KEY,
      user_or_subject_id TEXT
    );
  `);

  let failNext = false;

  const makeStmt = (sql, bound = []) => ({
    bind(...args) {
      return makeStmt(sql, args);
    },
    async first() {
      if (failNext) throw new Error('Simulated D1 failure');
      const row = sqlite.prepare(sql).get(...bound);
      return row ?? null;
    },
    async all() {
      if (failNext) throw new Error('Simulated D1 failure');
      return { results: sqlite.prepare(sql).all(...bound) };
    },
    async run() {
      if (failNext) throw new Error('Simulated D1 failure');
      const isCreateOrMulti = /^\s*(CREATE|DROP|ALTER)/i.test(sql);
      if (isCreateOrMulti) {
        sqlite.exec(sql);
        return { meta: { changes: 0 } };
      }
      const info = sqlite.prepare(sql).run(...bound);
      return { meta: { changes: Number(info.changes ?? 0) } };
    },
  });

  return {
    sqlite,
    setFail(v) {
      failNext = v;
    },
    db: {
      prepare(sql) {
        return makeStmt(sql, []);
      },
      async batch(stmts) {
        if (failNext) throw new Error('Simulated D1 batch failure');
        const out = [];
        for (const s of stmts) {
          out.push(await s.run());
        }
        return out;
      },
    },
  };
}

function makeEnvHook(envObj) {
  globalThis.__phase3TestEnv = envObj;
  const bindingURL = 'data:text/javascript,' + encodeURIComponent('export const env = globalThis.__phase3TestEnv');
  return registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'cloudflare:workers') return { url: bindingURL, shortCircuit: true };
      if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) {
        return next(specifier + '.ts', context);
      }
      return next(specifier, context);
    },
  });
}

test('Phase 3 default wrangler.json keeps production tracking strictly inactive and consent-gated', () => {
  const wrangler = JSON.parse(readFileSync(new URL('../wrangler.json', import.meta.url), 'utf8'));
  assert.equal(wrangler.vars.PUBLIC_WA_TRACKING_ENABLED, 'false');
  assert.equal(wrangler.vars.PUBLIC_WA_REFERENCE_ENABLED, 'false');
  assert.equal(wrangler.vars.PUBLIC_WA_TRACKING_REQUIRE_CONSENT, 'true');
  assert.equal(wrangler.previews.vars.PUBLIC_WA_TRACKING_ENABLED, 'false');
  assert.equal(wrangler.previews.vars.PUBLIC_WA_REFERENCE_ENABLED, 'false');
});

test('Reference ID generation is non-sequential STL-XXXXXXXX and sanitizers strip sensitive parameters/PII', () => {
  const r1 = generateWhatsAppReferenceId();
  const r2 = generateWhatsAppReferenceId();
  assert.match(r1, /^STL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  assert.match(r2, /^STL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  assert.notEqual(r1, r2);

  assert.equal(sanitizeWhatsAppPagePath('/directory?q=secret&token=abc#hash'), '/directory');
  assert.equal(sanitizeWhatsAppPagePath('/es/country/brazil-toys-games?utm_token=1'), '/es/country/brazil-toys-games');
  assert.equal(sanitizeWhatsAppPagePath('javascript:alert(1)'), null);

  assert.equal(sanitizeTrafficSource('https://www.google.com/search?q=private&token=xyz'), 'www.google.com');
  assert.equal(sanitizeTrafficSource('https://sinotradelink.com/directory?q=toys'), '');

  assert.equal(sanitizeSearchKeyword('fitness balls'), 'fitness balls');
  assert.equal(sanitizeSearchKeyword('buyer@example.com'), '');
  assert.equal(sanitizeSearchKeyword('+86 13800138000'), '');
});

test('POST /api/track/whatsapp stays inactive when flag is false, and enforces security, consent, idempotency, rate limit & 90d TTL when active', async () => {
  const mock = createD1SqliteMock();
  const runtimeEnv = {
    PUBLIC_WA_TRACKING_ENABLED: 'false',
    PUBLIC_WA_REFERENCE_ENABLED: 'false',
    PUBLIC_WA_TRACKING_REQUIRE_CONSENT: 'true',
    DB: mock.db,
  };
  const hooks = makeEnvHook(runtimeEnv);

  try {
    const { POST, ALL } = await import(`../src/pages/api/track/whatsapp.ts?t=${Date.now()}`);
    const makePost = (body, headers = {}, urlStr = 'https://sinotradelink.com/api/track/whatsapp') =>
      POST({
        request: new Request(urlStr, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Origin: 'https://sinotradelink.com',
            'Sec-Fetch-Site': 'same-origin',
            'CF-Connecting-IP': '203.0.113.10',
            ...headers,
          },
          body: typeof body === 'string' ? body : JSON.stringify(body),
        }),
        locals: {},
      });

    // 1. Inactive flag -> 202 no-op, 0 D1 writes
    const inactiveRes = await makePost({
      event_id: 'evt-inactive-0001',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/directory',
      cta_source: 'supplier_card',
      locale: 'en',
      consent_granted: true,
    });
    assert.equal(inactiveRes.status, 202);
    assert.deepEqual(await inactiveRes.json(), { ok: true, active: false, recorded: false });
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 0);

    // 2. GET /api/track/whatsapp -> 405 Method Not Allowed, never exposes stored events
    const getRes = await ALL({ request: new Request('https://sinotradelink.com/api/track/whatsapp', { method: 'GET' }) });
    assert.equal(getRes.status, 405);
    assert.equal(getRes.headers.get('cache-control'), 'private, no-store');
    assert.equal(getRes.headers.get('x-robots-tag'), 'noindex, nofollow');

    // Enable tracking for functional verification (synthetic test env only)
    runtimeEnv.PUBLIC_WA_TRACKING_ENABLED = 'true';
    runtimeEnv.PUBLIC_WA_REFERENCE_ENABLED = 'true';

    // 3. Cross-origin / missing Origin / Sec-Fetch-Site rejected (403)
    assert.equal((await makePost({ event_id: 'evt-origin-001', source_page: '/', cta_source: 'home_hero' }, { Origin: 'https://evil.example' })).status, 403);
    assert.equal((await makePost({ event_id: 'evt-origin-002', source_page: '/', cta_source: 'home_hero' }, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
    assert.equal(
      (
        await POST({
          request: new Request('https://sinotradelink.com/api/track/whatsapp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: 'evt-origin-003', source_page: '/', cta_source: 'home_hero' }),
          }),
          locals: {},
        })
      ).status,
      403
    );

    // 4. Unsupported Content-Type (415) & oversized payload (413)
    assert.equal((await makePost('a=1', { 'Content-Type': 'application/x-www-form-urlencoded' })).status, 415);
    assert.equal((await makePost('x'.repeat(2200))).status, 413);

    // 5. Invalid payloads & forbidden PII fields rejected (400)
    for (const bad of [
      '{not-json',
      { event_id: 'short', source_page: '/directory', cta_source: 'supplier_card' },
      { event_id: 'evt-valid-0001', reference_id: 'BADREF', source_page: '/directory', cta_source: 'supplier_card' },
      { event_id: 'evt-valid-0002', source_page: '/directory', cta_source: 'evil_slot' },
      { event_id: 'evt-valid-0003', source_page: '/directory', cta_source: 'supplier_card', locale: 'xx' },
      { event_id: 'evt-valid-0004', source_page: '/directory', cta_source: 'supplier_card', phone: '+8613800138000' },
      { event_id: 'evt-valid-0005', source_page: '/directory', cta_source: 'supplier_card', buyer_email: 'a@b.com' },
      { event_id: 'evt-valid-0006', source_page: '/directory', cta_source: 'supplier_card', raw_ip: '1.2.3.4' },
      { event_id: 'evt-valid-0007', source_page: '/directory', cta_source: 'supplier_card', message: 'private wa text' },
    ]) {
      const r = await makePost(bad);
      assert.equal(r.status, 400);
    }

    // 6. Consent & Global Privacy Control (Sec-GPC: 1) respected (0 writes)
    const noConsentRes = await makePost({
      event_id: 'evt-noconsent-01',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/supplier/54387',
      cta_source: 'supplier_detail_hero',
      locale: 'en',
      consent_granted: false,
    });
    assert.equal(noConsentRes.status, 202);
    assert.equal((await noConsentRes.json()).reason, 'consent_required');

    const gpcRes = await makePost(
      {
        event_id: 'evt-gpc-000001',
        reference_id: 'STL-8F2K7M9R',
        source_page: '/supplier/54387',
        cta_source: 'supplier_detail_hero',
        locale: 'en',
        consent_granted: true,
      },
      { 'Sec-GPC': '1' }
    );
    assert.equal(gpcRes.status, 202);
    assert.equal((await gpcRes.json()).reason, 'gpc_respected');
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 0);

    // 7. Valid supplier card click & sendBeacon text/plain JSON both succeed and sanitize fields
    const clickRes1 = await makePost(
      JSON.stringify({
        event_id: 'evt-card-0000001',
        reference_id: 'STL-8F2K7M9Q',
        source_page: '/ar/country/uae-toys-games?utm_source=test',
        cta_source: 'country_corridor',
        locale: 'ar',
        search_keyword: 'fitness balls',
        supplier_id: '54387',
        product_category: 'toys-games',
        country_corridor: 'uae',
        traffic_source: 'https://www.google.com/search?q=yiwu+secret',
        consent_granted: true,
      }),
      { 'Content-Type': 'text/plain;charset=UTF-8' }
    );
    assert.equal(clickRes1.status, 201);
    assert.equal(clickRes1.headers.get('cache-control'), 'private, no-store');
    assert.equal(clickRes1.headers.get('x-robots-tag'), 'noindex, nofollow');
    const json1 = await clickRes1.json();
    assert.equal(json1.recorded, true);
    assert.equal(json1.deduplicated, false);
    assert.equal(json1.reference_id, 'STL-8F2K7M9Q');

    const stored = mock.sqlite.prepare('SELECT * FROM whatsapp_clicks WHERE event_id = ?').get('evt-card-0000001');
    assert.equal(stored.source_page, '/ar/country/uae-toys-games');
    assert.equal(stored.traffic_source, 'www.google.com');
    assert.equal(stored.country_corridor, 'uae');
    assert.equal(stored.product_category, 'toys-games');
    assert.equal(stored.supplier_id, '54387');
    assert.equal(stored.locale, 'ar');
    assert.equal(stored.channel, 'website_whatsapp');
    assert.equal(stored.status, 'WhatsApp Clicked');
    assert.equal(stored.expires_at - stored.clicked_at, WA_CLICK_RETENTION_SECONDS);

    // 8. Duplicate event_id retry is idempotent (no duplicate row created)
    const dupRes = await makePost({
      event_id: 'evt-card-0000001',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/ar/country/uae-toys-games',
      cta_source: 'country_corridor',
      locale: 'ar',
      consent_granted: true,
    });
    assert.equal(dupRes.status, 200);
    assert.equal((await dupRes.json()).deduplicated, true);
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 1);

    // 9. Distinct second click is recorded independently
    const clickRes2 = await makePost({
      event_id: 'evt-card-0000002',
      reference_id: 'STL-9P4R2T6W',
      source_page: '/directory',
      cta_source: 'supplier_card',
      locale: 'es',
      supplier_id: '54387',
      consent_granted: true,
    });
    assert.equal(clickRes2.status, 201);
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 2);

    // Zero automatic confirmed buyer inquiries or consent rows created
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM inquiries').get().n, 0);
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM user_consents').get().n, 0);

    // 10. Expired rows are cleaned up opportunistically by 90d retention purge
    const oldTs = Math.floor(Date.now() / 1000) - WA_CLICK_RETENTION_SECONDS - 100;
    mock.sqlite.prepare(
      `INSERT INTO whatsapp_clicks (event_id, reference_id, clicked_at, expires_at, source_page, cta_source)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run('evt-expired-001', 'STL-OLD99999', oldTs, oldTs + WA_CLICK_RETENTION_SECONDS, '/contact', 'contact_page');

    const purgeTriggerRes = await makePost({
      event_id: 'evt-fresh-00003',
      reference_id: 'STL-3M7K9N2P',
      source_page: '/contact',
      cta_source: 'contact_page',
      locale: 'en',
      consent_granted: true,
    });
    assert.equal(purgeTriggerRes.status, 201);
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks WHERE event_id = ?').get('evt-expired-001').n, 0);
    assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 3);

    // 11. Fail-closed on D1 failure -> 503
    mock.setFail(true);
    const errRes = await makePost({
      event_id: 'evt-dbfail-0001',
      reference_id: 'STL-4X5Y6Z7A',
      source_page: '/contact',
      cta_source: 'contact_page',
      locale: 'en',
      consent_granted: true,
    });
    assert.equal(errRes.status, 503);
    mock.setFail(false);

    // 12. Rate limiting triggers 429 + Retry-After after 25 requests per minute
    let got429 = false;
    for (let i = 0; i < 30; i++) {
      const rlRes = await makePost({
        event_id: `evt-ratelimit-${String(i).padStart(2, '0')}`,
        source_page: '/',
        cta_source: 'home_hero',
        locale: 'en',
        consent_granted: true,
      });
      if (rlRes.status === 429) {
        assert.ok(Number(rlRes.headers.get('retry-after')) >= 1);
        got429 = true;
        break;
      }
    }
    assert.equal(got429, true);
  } finally {
    hooks.deregister();
    delete globalThis.__phase3TestEnv;
  }
});

test('Shared client tracker preserves personal WhatsApp URL, appends optional reference without overwriting text, skips chatbot handover, and never blocks navigation on failures', async () => {
  // Contextual prefill preservation + Reference suffix
  const baseSupplierUrl =
    'https://wa.me/8613482725985?text=' +
    encodeURIComponent('Hi SinoTradeLink, I am inquiring about "Demo Booth" (District 1).');
  const taggedUrl = appendReferenceToWhatsAppUrl(baseSupplierUrl, 'STL-8F2K7M9Q');
  const parsedTagged = new URL(taggedUrl);
  assert.equal(parsedTagged.hostname, 'wa.me');
  assert.equal(parsedTagged.pathname, '/8613482725985');
  assert.equal(
    parsedTagged.searchParams.get('text'),
    'Hi SinoTradeLink, I am inquiring about "Demo Booth" (District 1).\nReference: STL-8F2K7M9Q'
  );

  // Bare links without prefilled text stay clean
  assert.equal(appendReferenceToWhatsAppUrl('https://wa.me/8613482725985', 'STL-8F2K7M9Q'), 'https://wa.me/8613482725985');

  // Chatbot handover links are excluded to prevent double counting with CHATBOT_DB.handover_clicks
  assert.equal(
    isChatbotHandoverElement({
      closest(sel) {
        return sel.includes('data-wa-chatbot-handover');
      },
    }),
    true
  );

  // Mock anchor & failing transports: WhatsApp navigation is never blocked
  const attrs = new Map([
    ['href', baseSupplierUrl],
    ['data-wa-cta', 'supplier_card'],
    ['data-wa-supplier-id', '54387'],
    ['data-wa-locale', 'fr'],
  ]);
  const mockAnchor = {
    href: baseSupplierUrl,
    getAttribute(k) {
      return attrs.get(k) ?? null;
    },
    closest() {
      return null;
    },
  };

  // When inactive: untouched URL, 0 emissions
  const beacons = [];
  const offRes = handleWhatsAppNavigationEvent(
    mockAnchor,
    { enabled: false, referenceEnabled: false, consentRequired: true, locale: 'fr' },
    {
      win: { location: { pathname: '/fr/directory', search: '?q=toys', host: 'sinotradelink.com' } },
      doc: { referrer: '', documentElement: { getAttribute: () => 'granted' } },
      nav: {},
      transport: { sendBeacon: (u, b) => { beacons.push([u, b]); return true; } },
    }
  );
  assert.equal(offRes.tracked, false);
  assert.equal(offRes.updatedUrl, baseSupplierUrl);
  assert.equal(beacons.length, 0);

  // Active + failing sendBeacon & rejecting fetch must NOT throw and still returns valid WhatsApp URL
  const failRes = handleWhatsAppNavigationEvent(
    mockAnchor,
    { enabled: true, referenceEnabled: true, consentRequired: true, locale: 'fr' },
    {
      win: { location: { pathname: '/fr/directory', search: '?q=toys&phone=13800138000', host: 'sinotradelink.com' } },
      doc: { referrer: 'https://google.fr/search?q=yiwu', documentElement: { getAttribute: () => 'granted' } },
      nav: {},
      transport: {
        sendBeacon() {
          throw new Error('Beacon blocked');
        },
        async fetchFn() {
          return new Response('err', { status: 500 });
        },
      },
    }
  );
  assert.equal(failRes.tracked, true);
  assert.match(failRes.referenceId, /^STL-[A-Z0-9]{8}$/);
  assert.match(failRes.updatedUrl, /^https:\/\/wa\.me\/8613482725985\?text=/);

  // SendBeacon -> false triggers keepalive fetch fallback synchronously
  let fetchCalled = 0;
  const fallbackOk = emitWhatsAppTrackingEvent(
    {
      event_id: 'evt-fallback-01',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/directory',
      cta_source: 'supplier_card',
      locale: 'en',
      search_keyword: '',
      supplier_id: '54387',
      product_category: '',
      country_corridor: '',
      traffic_source: '',
      consent_granted: true,
    },
    {
      sendBeacon: () => false,
      async fetchFn(_url, init) {
        fetchCalled += 1;
        assert.equal(init.keepalive, true);
        return new Response('{}', { status: 201 });
      },
    }
  );
  assert.equal(fallbackOk, true);
  assert.equal(fetchCalled, 1);
});

test('All public templates preserve personal WhatsApp number, cover entry points, and exclude chatbot handover from duplicate tracking', () => {
  const layoutSrc = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.match(layoutSrc, /initWhatsAppClickTracking/);
  assert.match(layoutSrc, /data-wa-config=/);

  const cardSrc = readFileSync(new URL('../src/components/SupplierCard.astro', import.meta.url), 'utf8');
  assert.match(cardSrc, /wa\.me\/8613482725985/);
  assert.match(cardSrc, /data-wa-cta="supplier_card"/);
  assert.match(cardSrc, /data-wa-supplier-id=/);

  const detailSrc = readFileSync(new URL('../src/pages/supplier/[id].astro', import.meta.url), 'utf8');
  assert.match(detailSrc, /data-wa-cta="supplier_detail_hero"/);
  assert.match(detailSrc, /data-wa-cta="supplier_detail_sidebar"/);
  assert.match(detailSrc, /data-wa-cta="supplier_detail_freight"/);

  const widgetSrc = readFileSync(new URL('../src/components/WhatsAppWidget.astro', import.meta.url), 'utf8');
  assert.match(widgetSrc, /phoneNumber = "8613482725985"/);
  assert.match(widgetSrc, /__stlTrackWhatsAppAction/);

  const modalSrc = readFileSync(new URL('../src/components/ContactUnlockModal.astro', import.meta.url), 'utf8');
  assert.match(modalSrc, /data-wa-cta="rfq_modal_direct"/);
  assert.match(modalSrc, /data-wa-cta="rfq_modal_post_submit"/);

  const chatPanelSrc = readFileSync(new URL('../src/components/sino-chat-panel.ts', import.meta.url), 'utf8');
  assert.match(chatPanelSrc, /data-wa-chatbot-handover/);
  assert.match(chatPanelSrc, /action: 'handover-click'/);
});

