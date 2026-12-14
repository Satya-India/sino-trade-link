import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readSource(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

describe('WhatsApp contextual message fix & branding invariants', () => {
  it('reads supplier name and booth from explicit profile data attributes without reading RFQ button innerText', () => {
    const widget = readSource('src/components/WhatsAppWidget.astro');
    const supplierPage = readSource('src/pages/supplier/[id].astro');

    assert.match(supplierPage, /data-supplier-profile/);
    assert.match(supplierPage, /data-supplier-name=/);
    assert.match(supplierPage, /data-supplier-booth=/);

    assert.match(widget, /\[data-supplier-profile\]/);
    assert.match(widget, /data-supplier-name/);
    assert.match(widget, /data-supplier-booth/);
    assert.doesNotMatch(widget, /querySelector\(\s*['"]\[data-booth\]['"]\s*\)/);
    assert.doesNotMatch(widget, /\.innerText/);
    assert.match(widget, /const boothNo = attrName \? attrBooth : fallbackBooth/);
    assert.match(widget, /boothNo\s*\?/);
  });

  it('preserves existing WhatsApp destination number, official SVG mark, #25D366 branding, and zero Phase 3 tracking', () => {
    const widget = readSource('src/components/WhatsAppWidget.astro');
    const supplierPage = readSource('src/pages/supplier/[id].astro');
    const css = readSource('src/styles/global.css');

    assert.match(widget, /8613482725985/);
    assert.match(supplierPage, /8613482725985/);
    assert.match(css, /url\("\/brand\/whatsapp\.svg"\)/);
    assert.match(css, /\.whatsapp-action[\s\S]*#25d366/i);
    assert.match(widget, /whatsapp-action/);
    assert.match(supplierPage, /whatsapp-action/);
    assert.match(widget, /#25D366/i);

    for (const src of [widget, supplierPage]) {
      assert.doesNotMatch(src, /PUBLIC_WA_TRACKING_ENABLED/);
      assert.doesNotMatch(src, /track-whatsapp/);
    }
  });
});

describe('Accessibility & design system consistency invariants', () => {
  it('closes the language menu and WhatsApp popover on Escape and restores keyboard focus', () => {
    const navbar = readSource('src/components/Navbar.astro');
    const widget = readSource('src/components/WhatsAppWidget.astro');

    assert.match(navbar, /key === 'Escape'/);
    assert.match(navbar, /btn\.focus\(\)/);
    assert.match(navbar, /ArrowDown/);
    assert.match(navbar, /ArrowUp/);

    assert.match(widget, /key === 'Escape'/);
    assert.match(widget, /lastTrigger\?\.focus\(\)/);
  });

  it('provides enlarged footer corridor tap targets and consistent China Market Intelligence tokens', () => {
    const footer = readSource('src/components/Footer.astro');
    const css = readSource('src/styles/global.css');

    assert.match(footer, /market-footer/);
    assert.match(footer, /market-footer-corridors/);
    assert.match(css, /\.market-footer-corridors a[\s\S]*min-block-size:\s*36px/);
    assert.match(css, /--market-navy:\s*#101b30/);
    assert.match(css, /--market-ivory:\s*#fff9ed/);
    assert.match(css, /--market-champagne:\s*#f7e7c9/);
    assert.match(css, /\.market-interior-hero/);
    assert.match(css, /\.market-surface-ivory/);
  });
});
