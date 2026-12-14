import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { publicSupplierMatch, parseSupplierDirectoryFilters } from '../src/lib/public-supplier-search.ts';

const fixture = { shop_id: 123, clean_name: 'Demo supplier', district: '1', booth_no: 'A12',
  is_direct_factory: 'Yes', contact_person: 'Synthetic name', unmasked_direct_phone: 'test-contact',
  market_credit_score: 'synthetic-score', email: 'supplier@example.test' };

test('public supplier match projects an explicit set of bounded fields', () => {
  assert.deepEqual(publicSupplierMatch(fixture), {
    id: '123', name: 'Demo supplier', district: '1', booth: 'A12', factory: true
  });
  assert.equal(publicSupplierMatch({ ...fixture, shop_id: '' }), null);
  assert.equal(publicSupplierMatch({ ...fixture, clean_name: 'A'.repeat(200) }).name.length, 160);
});

test('directory pagination and filters use the same bounds for each locale', () => {
  assert.deepEqual(parseSupplierDirectoryFilters(new URLSearchParams('q=toy&district=2&page=2&factory=true')),
    { searchQuery: 'toy', districtFilter: '2', currentPage: 2, factoryFilter: true });
  for (const input of ['page=1.4', 'page=1201', 'district=8', 'factory=yes', 'q=%00x', 'q=' + 'x'.repeat(101)]) {
    assert.equal(parseSupplierDirectoryFilters(new URLSearchParams(input)), null, input);
  }
});

test('public search API enforces projection, result limit and availability', async () => {
  const state = { unavailable: true, fresh: true, fail: false, limit: undefined };
  const binding = {
    async batch() {},
    prepare(sql) {
      if (state.fail) throw new Error('fixture D1 offline');
      return {
        bind(...args) {
          if (sql.startsWith('SELECT shop_id')) state.limit = args.at(-1);
          return this;
        },
        async first() { return { count: state.fresh ? 2 : 31 }; },
        async all() { return { results: [fixture] }; },
      };
    },
  };
  globalThis.supplierFixtureEnvironment = { get DB() { return state.unavailable ? undefined : binding; } };
  const bindingURL = 'data:text/javascript,' + encodeURIComponent('export const env = globalThis.supplierFixtureEnvironment');
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'cloudflare:workers') return { url: bindingURL, shortCircuit: true };
      if (specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)) {
        return next(specifier + '.ts', context);
      }
      return next(specifier, context);
    },
  });
  try {
    const { GET } = await import('../src/pages/api/suppliers.json.ts');
    const request = async (query) => {
      const url = new URL('https://fixture.example/api/suppliers.json?' + query);
      return GET({ request: new Request(url), url, locals: {} });
    };
    assert.equal((await request('q=toy&page=2')).status, 400);
    assert.equal((await request('q=toy')).status, 503);
    state.unavailable = false;
    const result = await request('q=toy');
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(await result.json(), { data: [publicSupplierMatch(fixture)] });
    assert.equal(state.limit, 8);
    state.fresh = false;
    assert.equal((await request('q=toy')).status, 429);
    state.fail = true;
    assert.equal((await request('q=toy')).status, 503);
  } finally {
    hooks.deregister();
    delete globalThis.supplierFixtureEnvironment;
  }
});

test('retired supplier asset is absent from public artifacts and prefetch', () => {
  assert.equal(existsSync(new URL('../public/search-index.json', import.meta.url)), false);
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(layout, /search-index\.json/);
});

test('robots.txt allows approved AI search/retrieval/training crawlers while protecting private paths and middleware strips locale trailing slash', () => {
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  for (const allowedBot of [
    'Googlebot',
    'Google-Extended',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Applebot',
    'Applebot-Extended',
    'DuckAssistBot',
    'Meta-ExternalAgent',
    'MistralAI-User'
  ]) {
    assert.match(robots, new RegExp(`User-agent:\\s*${allowedBot}\\b[\\s\\S]*?Allow:\\s*/`), allowedBot);
    assert.doesNotMatch(robots, new RegExp(`User-agent:\\s*${allowedBot}\\s*\\nDisallow:\\s*/(?:\\s|$)`), `${allowedBot} must not have root Disallow`);
  }
  assert.match(robots, /Disallow:\s*\/app\//);
  assert.match(robots, /Disallow:\s*\/api\//);
  assert.match(robots, /Disallow:\s*\/\*\?\*/);
  const middleware = readFileSync(new URL('../src/middleware.ts', import.meta.url), 'utf8');
  assert.match(middleware, /pathname\.endsWith\('\/'\)/);
});

test('Phase 2 factual public copy keeps personal WhatsApp and published 2026-12-07 legal policies unchanged pending review', () => {
  const legal = readFileSync(new URL('../src/lib/legal.ts', import.meta.url), 'utf8');
  const privacy = readFileSync(new URL('../src/pages/privacy.astro', import.meta.url), 'utf8');
  const about = readFileSync(new URL('../src/pages/about.astro', import.meta.url), 'utf8');
  const howItWorks = readFileSync(new URL('../src/pages/how-it-works.astro', import.meta.url), 'utf8');
  const notifs = readFileSync(new URL('../src/lib/notifications.ts', import.meta.url), 'utf8');
  assert.match(legal, /LEGAL_POLICY_VERSION = '2026-12-07'/);
  assert.match(legal, /LEGAL_EMAIL:\s*'support@sinotradelink\.com'/);
  assert.doesNotMatch(privacy, /Draft Amendment/i);
  assert.match(about, /B2B trade facilitation/i);
  assert.doesNotMatch(about, /Request Factory Quote/i);
  assert.match(howItWorks, /Inquire on WhatsApp/i);
  assert.match(notifs, /NEW INBOUND BUYER INQUIRY/);
  assert.match(readFileSync(new URL('../src/components/WhatsAppWidget.astro', import.meta.url), 'utf8'), /8613482725985/);
});
