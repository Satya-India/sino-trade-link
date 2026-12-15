import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isChatbotEmergencyDisabled, resetChatbotEmergencyCacheForTest } from '../src/lib/chatbot-config.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function makeSupplierRow(id) {
  return {
    shop_id: String(id),
    name: `Supplier ${id}`,
    clean_name: `Supplier ${id}`,
    international_mobile: '',
    unmasked_direct_phone: '',
    contact_person: 'Owner',
    district: '1',
    floor: '1',
    gate: '1',
    street: 'A',
    booth_no: `A${id}`,
    is_direct_factory: 'No',
    years_in_futian: 5,
    market_credit_score: '5.0',
    chinese_official_category: '玩具',
    trust_badges: '',
    sample_products: 'toys',
    full_location: 'District 1',
    delivery_address: '',
    all_wechats: '',
    email: '',
    company_name: `Supplier ${id} Co.`,
  };
}

describe('SinoTradeLink Cost & D1 Optimization', () => {
  test('isChatbotEmergencyDisabled deduplicates and caches KV reads for 60s', async () => {
    resetChatbotEmergencyCacheForTest();
    let reads = 0;
    const mockEnv = {
      SESSION: {
        get: async () => {
          reads += 1;
          return '0';
        },
      },
    };

    const [r1, r2, r3] = await Promise.all([
      isChatbotEmergencyDisabled(mockEnv),
      isChatbotEmergencyDisabled(mockEnv),
      isChatbotEmergencyDisabled(mockEnv),
    ]);
    assert.equal(r1, false);
    assert.equal(r2, false);
    assert.equal(r3, false);
    assert.equal(await isChatbotEmergencyDisabled(mockEnv), false);
    assert.equal(reads, 1);

    resetChatbotEmergencyCacheForTest();
    assert.equal(
      await isChatbotEmergencyDisabled({ SESSION: { get: async () => '1' } }),
      true,
    );
  });

  test('getSuppliersPaginated skips COUNT(*) on under-full pages and caches counts/pages', async () => {
    const { createJiti } = await import('jiti');
    const jiti = createJiti(import.meta.url);
    const { getSuppliersPaginated, getFloorStats, clearSupplierQueryCache } = await jiti.import('../src/lib/data.ts');
    clearSupplierQueryCache();

    let countCalls = 0;
    let dataCalls = 0;
    let floorCalls = 0;
    const executedSql = [];

    const makeMockDb = (rowCount) => ({
      prepare: (sql) => {
        executedSql.push(sql);
        const runObj = {
          first: async () => {
            countCalls += 1;
            return { count: rowCount };
          },
          all: async () => {
            if (sql.includes('GROUP BY district, floor')) {
              floorCalls += 1;
              return { results: [{ district: '1', floor: '2', count: 42 }] };
            }
            dataCalls += 1;
            return { results: Array.from({ length: Math.min(rowCount, 24) }, (_, idx) => makeSupplierRow(1000 + idx)) };
          },
        };
        return {
          bind: (...args) => {
            const limitIdx = args.length >= 2 ? args[args.length - 2] : 24;
            const offsetIdx = args.length >= 1 ? args[args.length - 1] : 0;
            return {
              first: runObj.first,
              all: async () => {
                dataCalls += 1;
                const remaining = Math.max(0, rowCount - Number(offsetIdx));
                const sliceLen = Math.min(Number(limitIdx), remaining);
                return {
                  results: Array.from({ length: sliceLen }, (_, idx) => makeSupplierRow(1000 + Number(offsetIdx) + idx)),
                };
              },
            };
          },
          all: runObj.all,
        };
      },
    });

    // 1. Under-full page skips COUNT(*) and executes SELECT * only
    const underFull = await getSuppliersPaginated({
      query: 'specialty-underfull-item',
      page: 1,
      pageSize: 24,
      db: makeMockDb(9),
    });
    assert.equal(underFull.total, 9);
    assert.equal(underFull.suppliers.length, 9);
    assert.equal(dataCalls, 1);
    assert.equal(countCalls, 0);

    // 2. Identical repeat query hits isolate page cache with zero D1 calls
    const cachedPage = await getSuppliersPaginated({
      query: 'specialty-underfull-item',
      page: 1,
      pageSize: 24,
      db: makeMockDb(9),
    });
    assert.equal(cachedPage.total, 9);
    assert.equal(dataCalls, 1);
    assert.equal(countCalls, 0);

    // 3. Full page runs SELECT * first, then COUNT(*) once, and page 2 reuses cached COUNT(*)
    clearSupplierQueryCache();
    countCalls = 0;
    dataCalls = 0;
    executedSql.length = 0;
    const mockDb60 = makeMockDb(60);

    const page1 = await getSuppliersPaginated({ district: '1', page: 1, pageSize: 24, db: mockDb60 });
    assert.equal(page1.total, 60);
    assert.equal(page1.totalPages, 3);
    assert.equal(dataCalls, 1);
    assert.equal(countCalls, 1);
    assert.ok(executedSql[0].includes('ORDER BY shop_id ASC LIMIT ? OFFSET ?'), 'data query must execute first');

    const page2 = await getSuppliersPaginated({ district: '1', page: 2, pageSize: 24, db: mockDb60 });
    assert.equal(page2.total, 60);
    assert.equal(dataCalls, 2);
    assert.equal(countCalls, 1, 'page 2 must reuse cached count without re-running COUNT(*)');

    // 4. getFloorStats caches isolate result across calls
    const fs1 = await getFloorStats(makeMockDb(0));
    const fs2 = await getFloorStats(makeMockDb(0));
    assert.equal(fs1['district-1'][2], 42);
    assert.equal(fs2['district-1'][2], 42);
    assert.equal(floorCalls, 1);
  });

  test('robots.txt blocks unwanted commercial bots while keeping search and AI crawlers', () => {
    const robots = fs.readFileSync(path.join(rootDir, 'public/robots.txt'), 'utf8');
    for (const bot of ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DataForSeoBot', 'ElevenlabsCrawler']) {
      assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
    }
    for (const allowed of ['Googlebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Sitemap:']) {
      assert.ok(robots.includes(allowed), `robots.txt must preserve ${allowed}`);
    }
  });
});
