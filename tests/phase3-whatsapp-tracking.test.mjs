import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const runtimeEnv = {
  PUBLIC_WA_TRACKING_ENABLED: 'false',
  PUBLIC_WA_REFERENCE_ENABLED: 'false',
  PUBLIC_WA_TRACKING_REQUIRE_CONSENT: 'true',
  PUBLIC_WA_CLEANUP_ENABLED: 'false',
  DB: undefined,
};
globalThis.__phase3TestEnv = runtimeEnv;
const cfBindingUrl = 'data:text/javascript,' + encodeURIComponent('export const env = globalThis.__phase3TestEnv;');
const astroHandlerStubUrl =
  'data:text/javascript,' +
  encodeURIComponent('export async function handle() { return new Response("ok"); }');

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'cloudflare:workers') return { url: cfBindingUrl, shortCircuit: true };
    if (specifier === '@astrojs/cloudflare/handler') return { url: astroHandlerStubUrl, shortCircuit: true };
    if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) {
      return next(specifier + '.ts', context);
    }
    return next(specifier, context);
  },
});

const {
  WA_CLICK_RETENTION_SECONDS,
  classifyRecognizedSearchKeyword,
  generateWhatsAppReferenceId,
  queryActiveWebsiteWhatsAppClicks,
  resolveWhatsAppTrackingFlags,
  runScheduledWhatsAppRetentionCleanup,
  sanitizeTrafficSource,
  sanitizeWhatsAppPagePath,
} = await import('../src/lib/whatsapp-tracking.ts');

const {
  WA_CONSENT_COPY,
  getWhatsAppConsentCopy,
} = await import('../src/lib/wa-consent-copy.ts');

const {
  appendReferenceToWhatsAppUrl,
  emitWhatsAppTrackingEvent,
  getWhatsAppConsentState,
  handleWhatsAppNavigationEvent,
  hasWhatsAppTrackingConsent,
  isChatbotHandoverElement,
  isWhatsAppTrackingWithdrawn,
} = await import('../src/lib/wa-client.ts');

const workerModule = (await import('../src/worker.ts')).default;

test.after(() => {
  hooks.deregister();
  delete globalThis.__phase3TestEnv;
});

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

test('wrangler.json keeps daily Cron, worker entrypoint, inactive tracking & cleanup, and consent-required default', () => {
  const wrangler = JSON.parse(readFileSync(new URL('../wrangler.json', import.meta.url), 'utf8'));
  assert.equal(wrangler.main, './src/worker.ts');
  assert.deepEqual(wrangler.triggers?.crons, ['15 3 * * *']);
  assert.equal(wrangler.vars.PUBLIC_WA_TRACKING_ENABLED, 'false');
  assert.equal(wrangler.vars.PUBLIC_WA_REFERENCE_ENABLED, 'false');
  assert.equal(wrangler.vars.PUBLIC_WA_TRACKING_REQUIRE_CONSENT, 'true');
  assert.equal(wrangler.vars.PUBLIC_WA_CLEANUP_ENABLED, 'false');
  assert.equal(wrangler.previews.vars.PUBLIC_WA_TRACKING_ENABLED, 'false');
  assert.equal(wrangler.previews.vars.PUBLIC_WA_REFERENCE_ENABLED, 'false');
  assert.equal(wrangler.previews.vars.PUBLIC_WA_CLEANUP_ENABLED, 'false');
});

test('Recognized keyword classifier keeps catalog terms and strictly omits arbitrary free-text PII', () => {
  const r1 = generateWhatsAppReferenceId();
  const r2 = generateWhatsAppReferenceId();
  assert.match(r1, /^STL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  assert.match(r2, /^STL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  assert.notEqual(r1, r2);

  assert.equal(sanitizeWhatsAppPagePath('/directory?q=secret&token=abc#hash'), '/directory');
  assert.equal(sanitizeWhatsAppPagePath('/es/country/brazil-plush-toys-stuffed-animals?utm_token=1'), '/es/country/brazil-plush-toys-stuffed-animals');
  assert.equal(sanitizeWhatsAppPagePath('javascript:alert(1)'), null);

  assert.equal(sanitizeTrafficSource('https://www.google.com/search?q=private&token=xyz'), 'www.google.com');
  assert.equal(sanitizeTrafficSource('https://sinotradelink.com/directory?q=toys'), '');

  // Recognized catalog terms preserved cleanly
  assert.equal(classifyRecognizedSearchKeyword('plush'), 'plush');
  assert.equal(classifyRecognizedSearchKeyword('Kitchenware'), 'kitchenware');
  assert.equal(classifyRecognizedSearchKeyword('led lighting'), 'led lighting');
  assert.equal(classifyRecognizedSearchKeyword('Juguetes y Juegos'), 'toys & games');

  // Unrecognized free text, personal names, emails, phones, and custom notes strictly omitted
  assert.equal(classifyRecognizedSearchKeyword('John Smith plush order'), '');
  assert.equal(classifyRecognizedSearchKeyword('contact ACME Trading Ltd'), '');
  assert.equal(classifyRecognizedSearchKeyword('buyer@example.com'), '');
  assert.equal(classifyRecognizedSearchKeyword('+86 13800138000'), '');
  assert.equal(classifyRecognizedSearchKeyword('my custom booth query 62159'), '');
});

test('POST /api/track/whatsapp enforces inactive cached-page guard, strict 12-key schema, consent, withdrawal, idempotency & rate limits', async () => {
  const mock = createD1SqliteMock();
  runtimeEnv.DB = mock.db;
  runtimeEnv.PUBLIC_WA_TRACKING_ENABLED = 'false';
  runtimeEnv.PUBLIC_WA_REFERENCE_ENABLED = 'false';
  runtimeEnv.PUBLIC_WA_TRACKING_REQUIRE_CONSENT = 'true';
  runtimeEnv.PUBLIC_WA_CLEANUP_ENABLED = 'false';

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

  // 1. Even if a cached page still fires a tracking payload after server deactivation -> 202 zero writes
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

  // 4. Unsupported Content-Type (415) & oversized payload (413)
  assert.equal((await makePost('a=1', { 'Content-Type': 'application/x-www-form-urlencoded' })).status, 415);
  assert.equal((await makePost('x'.repeat(2200))).status, 413);

  // 5. Invalid payloads, unexpected extra keys, invalid supplier ID, invalid country/category rejected (400)
  for (const bad of [
    '{not-json',
    { event_id: 'short', source_page: '/directory', cta_source: 'supplier_card' },
    { event_id: 'evt-valid-0001', reference_id: 'BADREF', source_page: '/directory', cta_source: 'supplier_card' },
    { event_id: 'evt-valid-0002', source_page: '/directory', cta_source: 'evil_slot' },
    { event_id: 'evt-valid-0003', source_page: '/directory', cta_source: 'supplier_card', locale: 'xx' },
    { event_id: 'evt-valid-0004', source_page: '/directory', cta_source: 'supplier_card', supplier_id: 'John Smith' },
    { event_id: 'evt-valid-0005', source_page: '/directory', cta_source: 'supplier_card', country_corridor: 'narnia' },
    { event_id: 'evt-valid-0006', source_page: '/directory', cta_source: 'supplier_card', product_category: 'free-text-cat' },
    { event_id: 'evt-valid-0007', source_page: '/directory', cta_source: 'supplier_card', arbitrary_field: 'leak' },
    { event_id: 'evt-valid-0008', source_page: '/directory', cta_source: 'supplier_card', phone: '+8613800138000' },
  ]) {
    const r = await makePost(bad);
    assert.equal(r.status, 400);
  }

  // 6. Consent-required, withdrawal & Global Privacy Control (Sec-GPC: 1) respected (0 writes)
  const noConsentRes = await makePost({
    event_id: 'evt-noconsent-01',
    reference_id: 'STL-8F2K7M9Q',
    source_page: '/supplier/9999991',
    cta_source: 'supplier_detail_hero',
    locale: 'en',
    consent_granted: false,
  });
  assert.equal(noConsentRes.status, 202);
  assert.equal((await noConsentRes.json()).reason, 'consent_required');

  const withdrawnRes = await makePost({
    event_id: 'evt-withdraw-01',
    reference_id: 'STL-8F2K7M9Q',
    source_page: '/supplier/9999991',
    cta_source: 'supplier_detail_hero',
    locale: 'en',
    consent_granted: true,
    consent_withdrawn: true,
  });
  assert.equal(withdrawnRes.status, 202);
  assert.equal((await withdrawnRes.json()).reason, 'consent_withdrawn');

  const gpcRes = await makePost(
    {
      event_id: 'evt-gpc-000001',
      reference_id: 'STL-8F2K7M9R',
      source_page: '/supplier/9999991',
      cta_source: 'supplier_detail_hero',
      locale: 'en',
      consent_granted: true,
    },
    { 'Sec-GPC': '1' }
  );
  assert.equal(gpcRes.status, 202);
  assert.equal((await gpcRes.json()).reason, 'gpc_respected');
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 0);

  // 7. Valid sendBeacon click persists normalized catalog keyword and omits unclassified search strings
  const clickRes1 = await makePost(
    JSON.stringify({
      event_id: 'evt-card-0000001',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/ar/country/uae-plush-toys-stuffed-animals?utm_source=test',
      cta_source: 'country_corridor',
      locale: 'ar',
      search_keyword: 'plush',
      supplier_id: '9999991',
      product_category: 'plush-toys-stuffed-animals',
      country_corridor: 'uae',
      traffic_source: 'https://www.google.com/search?q=yiwu+secret',
      consent_granted: true,
    }),
    { 'Content-Type': 'text/plain;charset=UTF-8' }
  );
  assert.equal(clickRes1.status, 201);
  assert.equal((await clickRes1.json()).recorded, true);

  const clickFreeText = await makePost({
    event_id: 'evt-card-0000002',
    reference_id: 'STL-9P4R2T6W',
    source_page: '/directory',
    cta_source: 'directory_banner',
    locale: 'en',
    search_keyword: 'Call Sarah Jenkins tomorrow +1 555 234567',
    consent_granted: true,
  });
  assert.equal(clickFreeText.status, 201);
  const storedFree = mock.sqlite.prepare('SELECT search_keyword FROM whatsapp_clicks WHERE event_id = ?').get('evt-card-0000002');
  assert.equal(storedFree.search_keyword, '');

  // 8. Duplicate event_id retry is idempotent (no duplicate row)
  const dupRes = await makePost({
    event_id: 'evt-card-0000001',
    reference_id: 'STL-8F2K7M9Q',
    source_page: '/ar/country/uae-plush-toys-stuffed-animals',
    cta_source: 'country_corridor',
    locale: 'ar',
    consent_granted: true,
  });
  assert.equal(dupRes.status, 200);
  assert.equal((await dupRes.json()).deduplicated, true);
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 2);

  // Zero automatic confirmed buyer inquiries or consent rows created
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM inquiries').get().n, 0);
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM user_consents').get().n, 0);

  // 9. Fail-closed on D1 failure -> 503
  mock.setFail(true);
  const errRes = await makePost({
    event_id: 'evt-dbfail-0001',
    source_page: '/contact',
    cta_source: 'contact_page',
    locale: 'en',
    consent_granted: true,
  });
  assert.equal(errRes.status, 503);
  mock.setFail(false);

  // 10. Rate limit triggers 429 on burst > 25/60s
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
});

test('Scheduled daily Cron cleanup removes all expired rows after idle periods and active admin query excludes expired records', async () => {
  const mock = createD1SqliteMock();
  const nowSec = Math.floor(Date.now() / 1000);
  const oldTs = nowSec - WA_CLICK_RETENTION_SECONDS - 10;

  // Insert 25 synthetic expired records + 1 active record + 1 inquiry + 1 user_consent
  for (let i = 0; i < 25; i++) {
    mock.sqlite.prepare(
      `INSERT INTO whatsapp_clicks (event_id, reference_id, clicked_at, expires_at, source_page, cta_source)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(`evt-exp-${i}`, `STL-EXP${String(i).padStart(5, '0')}`, oldTs, nowSec - 1, '/directory', 'supplier_card');
  }
  mock.sqlite.prepare(
    `INSERT INTO whatsapp_clicks (event_id, reference_id, clicked_at, expires_at, source_page, cta_source)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run('evt-active-1', 'STL-ACT12345', nowSec, nowSec + WA_CLICK_RETENTION_SECONDS, '/supplier/9999991', 'supplier_detail_hero');
  mock.sqlite.prepare(`INSERT INTO inquiries (id, shop_id, buyer_name) VALUES ('inq-1', '9999991', 'Existing Inquiry')`).run();
  mock.sqlite.prepare(`INSERT INTO user_consents (id, user_or_subject_id) VALUES ('con-1', 'buyer@example.test')`).run();

  // Admin read helper excludes all 25 expired rows even before Cron runs
  const activeBeforeCleanup = await queryActiveWebsiteWhatsAppClicks(mock.db, { nowSec });
  assert.equal(activeBeforeCleanup.length, 1);
  assert.equal(activeBeforeCleanup[0].event_id, 'evt-active-1');

  // Cleanup disabled by default (does not touch D1)
  const skipped = await runScheduledWhatsAppRetentionCleanup({ PUBLIC_WA_CLEANUP_ENABLED: 'false', DB: mock.db }, nowSec);
  assert.equal(skipped.executed, false);
  assert.equal(skipped.reason, 'cleanup_disabled');
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 26);

  // Enable cleanup and invoke Worker scheduled() handler across idle period
  let waitedPromise = null;
  await workerModule.scheduled(
    { cron: '15 3 * * *' },
    { PUBLIC_WA_CLEANUP_ENABLED: 'true', DB: mock.db },
    { waitUntil(p) { waitedPromise = p; } }
  );
  await waitedPromise;

  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM whatsapp_clicks').get().n, 1);
  assert.equal(mock.sqlite.prepare('SELECT event_id FROM whatsapp_clicks').get().event_id, 'evt-active-1');
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM inquiries').get().n, 1);
  assert.equal(mock.sqlite.prepare('SELECT COUNT(*) AS n FROM user_consents').get().n, 1);
});

test('Shared client tracker respects consent withdrawal, suppresses references when inactive/denied, skips chatbot handover & never blocks navigation', async () => {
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

  // Consent withdrawal / DoNotTrack / GPC checks
  assert.equal(
    isWhatsAppTrackingWithdrawn({
      win: {},
      doc: { documentElement: { getAttribute: () => 'denied' } },
      nav: {},
    }),
    true
  );
  assert.equal(
    hasWhatsAppTrackingConsent(
      { enabled: true, referenceEnabled: true, consentRequired: false, locale: 'en' },
      { win: {}, doc: { documentElement: { getAttribute: () => 'denied' } }, nav: {} }
    ),
    false
  );
  assert.equal(
    hasWhatsAppTrackingConsent(
      { enabled: true, referenceEnabled: true, consentRequired: true, locale: 'en' },
      { win: {}, doc: { documentElement: { getAttribute: () => null } }, nav: { doNotTrack: '1' } }
    ),
    false
  );

  // Chatbot handover links are excluded to prevent double counting with CHATBOT_DB.handover_clicks
  assert.equal(
    isChatbotHandoverElement({
      closest(sel) {
        return sel.includes('data-wa-chatbot-handover');
      },
    }),
    true
  );

  const attrs = new Map([
    ['href', baseSupplierUrl],
    ['data-wa-cta', 'supplier_card'],
    ['data-wa-supplier-id', '9999991'],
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

  // Inactive mode & withdrawn consent both suppress Reference suffix and beacon
  for (const scenario of [
    { cfg: { enabled: false, referenceEnabled: true, consentRequired: false, locale: 'fr' }, attr: 'granted' },
    { cfg: { enabled: true, referenceEnabled: true, consentRequired: false, locale: 'fr' }, attr: 'denied' },
  ]) {
    const beacons = [];
    const res = handleWhatsAppNavigationEvent(mockAnchor, scenario.cfg, {
      win: { location: { pathname: '/fr/directory', host: 'sinotradelink.com' } },
      doc: { referrer: '', documentElement: { getAttribute: () => scenario.attr } },
      nav: {},
      transport: { sendBeacon: (u, b) => { beacons.push([u, b]); return true; } },
    });
    assert.equal(res.tracked, false);
    assert.equal(res.referenceId, null);
    assert.equal(res.updatedUrl, baseSupplierUrl);
    assert.equal(beacons.length, 0);
  }

  // Active + failing transports never block navigation and return valid WhatsApp URL + Reference
  const failRes = handleWhatsAppNavigationEvent(
    mockAnchor,
    { enabled: true, referenceEnabled: true, consentRequired: true, locale: 'fr', searchKeyword: 'plush toys' },
    {
      win: { location: { pathname: '/fr/directory', host: 'sinotradelink.com' } },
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
  assert.equal(new URL(failRes.updatedUrl).searchParams.get('text').endsWith(`Reference: ${failRes.referenceId}`), true);

  let fetchCalled = 0;
  const fallbackOk = emitWhatsAppTrackingEvent(
    {
      event_id: 'evt-fallback-01',
      reference_id: 'STL-8F2K7M9Q',
      source_page: '/directory',
      cta_source: 'supplier_card',
      locale: 'en',
      search_keyword: 'plush',
      supplier_id: '9999991',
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

test('Explicit opt-in preference UI supports all 8 languages, honors refusal/withdrawal/GPC, avoids anonymity overclaims, and stays inactive when tracking is off', async () => {
  const expectedLocales = ['en', 'es', 'pt', 'fr', 'de', 'ar', 'ru', 'it'];
  assert.deepEqual(Object.keys(WA_CONSENT_COPY).sort(), [...expectedLocales].sort());
  const forbiddenAnonRe = /\b(anonymous|anonymously|anonimo|anónimo|anonyme|anonym|anonim)\b|مجهول|аноним/i;

  for (const locale of expectedLocales) {
    const copy = getWhatsAppConsentCopy(locale);
    for (const [k, v] of Object.entries(copy)) {
      assert.equal(typeof v, 'string', `${locale}.${k} must be a string`);
      assert.ok(v.trim().length >= 3, `${locale}.${k} must be non-empty`);
      assert.equal(forbiddenAnonRe.test(v), false, `${locale}.${k} must not claim guaranteed anonymity`);
    }
    assert.ok(copy.description.includes('90'), `${locale} disclosure must state 90-day retention`);
  }

  // No preselected consent; explicit opt-in required; refusal/withdrawal/GPC never grant consent
  const makeEnv = (stored, nav = {}) => ({
    nav,
    doc: { documentElement: { getAttribute: () => null } },
    win: {
      localStorage: { getItem: (k) => (k === 'stl_wa_consent' ? stored : null) },
    },
  });
  const optInCfg = { enabled: true, referenceEnabled: true, consentRequired: true, locale: 'en' };
  assert.equal(getWhatsAppConsentState(makeEnv(null)), 'unset');
  assert.equal(hasWhatsAppTrackingConsent(optInCfg, makeEnv(null)), false);
  assert.equal(getWhatsAppConsentState(makeEnv('denied')), 'denied');
  assert.equal(hasWhatsAppTrackingConsent(optInCfg, makeEnv('denied')), false);
  assert.equal(getWhatsAppConsentState(makeEnv('granted')), 'granted');
  assert.equal(hasWhatsAppTrackingConsent(optInCfg, makeEnv('granted')), true);
  assert.equal(getWhatsAppConsentState(makeEnv('granted', { globalPrivacyControl: true })), 'signal');
  assert.equal(hasWhatsAppTrackingConsent(optInCfg, makeEnv('granted', { globalPrivacyControl: true })), false);
  assert.equal(getWhatsAppConsentState(makeEnv('granted', { doNotTrack: '1' })), 'signal');
  assert.equal(hasWhatsAppTrackingConsent(optInCfg, makeEnv('granted', { doNotTrack: '1' })), false);

  // Retention cleanup flag operates independently when new capture is disabled
  const splitFlags = resolveWhatsAppTrackingFlags({
    PUBLIC_WA_TRACKING_ENABLED: 'false',
    PUBLIC_WA_REFERENCE_ENABLED: 'false',
    PUBLIC_WA_TRACKING_REQUIRE_CONSENT: 'true',
    PUBLIC_WA_CLEANUP_ENABLED: 'true',
  });
  assert.equal(splitFlags.trackingEnabled, false);
  assert.equal(splitFlags.referenceEnabled, false);
  assert.equal(splitFlags.cleanupEnabled, true);

  const mock = createD1SqliteMock();
  const nowSec = Math.floor(Date.now() / 1000);
  mock.sqlite.prepare(
    `INSERT INTO whatsapp_clicks (event_id, reference_id, clicked_at, expires_at, source_page, cta_source)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run('evt-split-exp', 'STL-SPLITEXP', nowSec - 86400 * 95, nowSec - 10, '/directory', 'supplier_card');
  const cleanupRes = await runScheduledWhatsAppRetentionCleanup(
    { PUBLIC_WA_TRACKING_ENABLED: 'false', PUBLIC_WA_CLEANUP_ENABLED: 'true', DB: mock.db },
    nowSec
  );
  assert.equal(cleanupRes.executed, true);
  assert.equal(cleanupRes.deleted, 1);

  // Layout, Footer & Preference component wiring
  const layoutSrc = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.match(layoutSrc, /WhatsAppConsentPreference/);
  assert.match(layoutSrc, /waFlags\.trackingEnabled && waFlags\.requireConsent/);
  const prefSrc = readFileSync(new URL('../src/components/WhatsAppConsentPreference.astro', import.meta.url), 'utf8');
  assert.match(prefSrc, /dir=\{dir\}/);
  assert.match(prefSrc, /stl-wa-consent-accept/);
  assert.match(prefSrc, /stl-wa-consent-refuse/);
  assert.match(prefSrc, /stl-wa-consent-withdraw/);
  const footerSrc = readFileSync(new URL('../src/components/Footer.astro', import.meta.url), 'utf8');
  assert.match(footerSrc, /stl-wa-consent-manage/);
  assert.equal(prefSrc.includes('checkbox') && /checked/.test(prefSrc), false);
});
