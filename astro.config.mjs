import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

/**
 * Resolve real last-commit UTC ISO timestamp across source files at build time.
 * Never fabricates dates or falls back to build/request time.
 * @param {string[]} relPaths
 * @returns {string | undefined}
 */
function gitLastmod(relPaths) {
  const existing = relPaths.filter((p) => existsSync(p));
  if (existing.length === 0) return undefined;
  try {
    const raw = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...existing], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return raw ? new Date(raw).toISOString() : undefined;
  } catch {
    return undefined;
  }
}

const SITEMAP_LASTMOD = {
  home: gitLastmod(['src/pages/index.astro']),
  directory: gitLastmod(['src/pages/directory.astro', 'src/lib/data.ts']),
  marketMap: gitLastmod(['src/pages/market-map.astro']),
  sourcingGuide: gitLastmod(['src/pages/sourcing-guide.astro']),
  countries: gitLastmod(['src/pages/countries.astro', 'src/lib/countries.ts']),
  forSuppliers: gitLastmod(['src/pages/for-suppliers.astro']),
  about: gitLastmod(['src/pages/about.astro']),
  howItWorks: gitLastmod(['src/pages/how-it-works.astro']),
  contact: gitLastmod(['src/pages/contact.astro']),
  privacy: gitLastmod(['src/pages/privacy.astro', 'src/lib/legal.ts']),
  terms: gitLastmod(['src/pages/terms.astro', 'src/lib/legal.ts']),
  refund: gitLastmod(['src/pages/refund.astro', 'src/lib/legal.ts']),
  takedown: gitLastmod(['src/pages/takedown.astro', 'src/lib/legal.ts']),
  district: gitLastmod(['src/pages/district/[slug].astro', 'src/lib/districts.ts']),
  category: gitLastmod(['src/pages/category/[slug].astro', 'src/lib/categories.ts']),
  country: gitLastmod(['src/pages/country/[slug].astro', 'src/lib/countries.ts', 'src/lib/categories.ts']),
  localeHome: gitLastmod(['src/pages/[locale]/index.astro', 'src/lib/i18n.ts']),
  localeDirectory: gitLastmod(['src/pages/[locale]/directory.astro', 'src/lib/i18n.ts', 'src/lib/data.ts']),
  localeCountries: gitLastmod(['src/pages/[locale]/countries.astro', 'src/lib/i18n.ts', 'src/lib/countries.ts']),
  localeCountry: gitLastmod(['src/pages/[locale]/country/[slug].astro', 'src/lib/countries.ts', 'src/lib/i18n.ts']),
  supplier: gitLastmod(['src/pages/supplier/[id].astro']),
};

// https://astro.build/config
export default defineConfig({
  site: 'https://www.sinotradelink.com',
  trailingSlash: 'ignore',
  output: 'server',
  adapter: cloudflare({
    platformProxy: {
      enabled: true
    }
  }),
  vite: {
    plugins: [tailwindcss()],
    define: {
      __SITEMAP_LASTMOD__: JSON.stringify(SITEMAP_LASTMOD),
    },
    build: {
      sourcemap: false
    }
  }
});
