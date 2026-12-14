export interface WhatsAppClientConfig {
  enabled: boolean;
  referenceEnabled: boolean;
  consentRequired: boolean;
  locale: string;
  supplierId?: string;
  productCategory?: string;
  countryCorridor?: string;
  searchKeyword?: string;
}

export interface WhatsAppClickPayload {
  event_id: string;
  reference_id: string;
  source_page: string;
  cta_source: string;
  locale: string;
  search_keyword: string;
  supplier_id: string;
  product_category: string;
  country_corridor: string;
  traffic_source: string;
  consent_granted: boolean;
  consent_withdrawn?: boolean;
}

const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const VALID_LOCALES = new Set(['en', 'es', 'pt', 'fr', 'de', 'ar', 'ru', 'it']);
const REFERENCE_LINE_RE = /\nReference:\s*STL-[A-Z0-9]{6,12}$/;

const originalHrefCache = new WeakMap<HTMLAnchorElement, string>();

export function generateClientEventId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {}
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  }
  return 'wa-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateClientReferenceId(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let code = 'STL-';
  for (let i = 0; i < 8; i++) {
    code += REFERENCE_ALPHABET[bytes[i] % REFERENCE_ALPHABET.length];
  }
  return code;
}

export function sanitizeClientKeyword(raw: string | null | undefined): string {
  const clean = String(raw || '').replace(/[\r\n\0]+/g, ' ').trim().slice(0, 80);
  if (!clean) return '';
  if (clean.includes('@') || /\d{7,}/.test(clean.replace(/[\s()-]/g, ''))) return '';
  return clean;
}

export function extractExternalTrafficSource(referrer: string | null | undefined, currentHost: string): string {
  if (!referrer) return '';
  try {
    const parsed = new URL(referrer);
    const refHost = parsed.hostname.toLowerCase();
    const cur = (currentHost || '').toLowerCase();
    if (!refHost || refHost === cur || refHost === 'sinotradelink.com' || refHost.endsWith('.sinotradelink.com')) {
      return '';
    }
    return refHost.slice(0, 100);
  } catch {
    return '';
  }
}

export type WhatsAppConsentState = 'signal' | 'granted' | 'denied' | 'unset';

export function isPrivacySignalActive(
  envOpts?: { nav?: Navigator }
): boolean {
  const nav = envOpts?.nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);
  return Boolean(nav && ((nav as any).globalPrivacyControl === true || (nav as any).doNotTrack === '1'));
}

export function isWhatsAppTrackingWithdrawn(
  envOpts?: { doc?: Document; win?: Window; nav?: Navigator }
): boolean {
  if (isPrivacySignalActive(envOpts)) {
    return true;
  }
  const win = envOpts?.win ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = envOpts?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (win && (win as any).__STL_WA_CONSENT_GRANTED === false) {
    return true;
  }
  if (doc?.documentElement?.getAttribute('data-stl-wa-consent') === 'denied') {
    return true;
  }
  try {
    if (win?.localStorage?.getItem('stl_wa_consent') === 'denied') {
      return true;
    }
  } catch {}
  return false;
}

export function getWhatsAppConsentState(
  envOpts?: { doc?: Document; win?: Window; nav?: Navigator }
): WhatsAppConsentState {
  if (isPrivacySignalActive(envOpts)) {
    return 'signal';
  }
  if (isWhatsAppTrackingWithdrawn(envOpts)) {
    return 'denied';
  }
  const win = envOpts?.win ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = envOpts?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (win && (win as any).__STL_WA_CONSENT_GRANTED === true) {
    return 'granted';
  }
  if (doc?.documentElement?.getAttribute('data-stl-wa-consent') === 'granted') {
    return 'granted';
  }
  try {
    if (win?.localStorage?.getItem('stl_wa_consent') === 'granted') {
      return 'granted';
    }
  } catch {}
  return 'unset';
}

export function hasWhatsAppTrackingConsent(
  config: WhatsAppClientConfig,
  envOpts?: { doc?: Document; win?: Window; nav?: Navigator }
): boolean {
  if (isWhatsAppTrackingWithdrawn(envOpts)) {
    return false;
  }
  if (!config.consentRequired) {
    return true;
  }
  const win = envOpts?.win ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = envOpts?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (win && (win as any).__STL_WA_CONSENT_GRANTED === true) {
    return true;
  }
  if (doc?.documentElement?.getAttribute('data-stl-wa-consent') === 'granted') {
    return true;
  }
  try {
    if (win?.localStorage?.getItem('stl_wa_consent') === 'granted') {
      return true;
    }
  } catch {}
  return false;
}

export function appendReferenceToWhatsAppUrl(rawHref: string, referenceId: string): string {
  try {
    const parsed = new URL(rawHref);
    if (parsed.hostname.toLowerCase() !== 'wa.me') return rawHref;
    const existingText = parsed.searchParams.get('text');
    if (!existingText || !existingText.trim()) {
      return rawHref;
    }
    const cleanExisting = existingText.replace(REFERENCE_LINE_RE, '').trimEnd();
    parsed.searchParams.set('text', `${cleanExisting}\nReference: ${referenceId}`);
    return parsed.toString();
  } catch {
    return rawHref;
  }
}

export function inferCtaSource(anchor: Element | null, pathname: string): string {
  const explicit = anchor?.getAttribute('data-wa-cta')?.trim();
  if (explicit) return explicit;
  if (anchor?.id === 'gate-direct-whatsapp-link') return 'rfq_modal_direct';
  if (anchor?.id === 'revealed-whatsapp-link') return 'rfq_modal_post_submit';
  if (anchor?.id === 'send-wa-btn') return 'floating_widget';
  if (anchor?.closest('footer')) return 'footer';
  if (pathname.includes('/supplier/')) return 'supplier_detail_hero';
  if (pathname.includes('/country/')) return 'country_corridor';
  if (pathname.includes('/category/')) return 'category_hero';
  if (pathname.includes('/district/')) return 'district_hero';
  if (pathname.includes('/directory')) return 'directory_banner';
  if (pathname.includes('/countries')) return 'countries_hub';
  if (pathname.includes('/contact')) return 'contact_page';
  if (pathname.includes('/about')) return 'about_page';
  if (pathname.includes('/how-it-works')) return 'how_it_works';
  if (pathname.includes('/market-map')) return 'market_map';
  if (pathname.includes('/sourcing-guide')) return 'sourcing_guide_freight';
  if (pathname === '/' || /^\/(?:es|pt|fr|de|ar|ru|it)\/?$/.test(pathname)) return 'home_hero';
  return 'other_public';
}

export function isChatbotHandoverElement(el: Element | null): boolean {
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(el.closest('#stl-chat-root, [data-wa-chatbot-handover="true"]'));
}

export function buildClickPayload(params: {
  element?: Element | null;
  ctaSource?: string;
  config: WhatsAppClientConfig;
  pathname: string;
  referrer?: string;
  host?: string;
  consentGranted: boolean;
  consentWithdrawn?: boolean;
  eventId?: string;
  referenceId?: string;
}): WhatsAppClickPayload {
  const el = params.element ?? null;
  const rawLocale = el?.getAttribute('data-wa-locale') || params.config.locale || 'en';
  const locale = VALID_LOCALES.has(rawLocale) ? rawLocale : 'en';

  return {
    event_id: params.eventId || generateClientEventId(),
    reference_id: params.referenceId || generateClientReferenceId(),
    source_page: (params.pathname || '/').slice(0, 200),
    cta_source: params.ctaSource || inferCtaSource(el, params.pathname || '/'),
    locale,
    search_keyword: sanitizeClientKeyword(
      el?.getAttribute('data-wa-keyword') || params.config.searchKeyword || ''
    ),
    supplier_id: (el?.getAttribute('data-wa-supplier-id') || params.config.supplierId || '').trim().slice(0, 32),
    product_category: (el?.getAttribute('data-wa-category') || params.config.productCategory || '').trim().slice(0, 80),
    country_corridor: (el?.getAttribute('data-wa-corridor') || params.config.countryCorridor || '').trim().slice(0, 64),
    traffic_source: extractExternalTrafficSource(params.referrer, params.host || ''),
    consent_granted: params.consentGranted,
    ...(params.consentWithdrawn ? { consent_withdrawn: true } : {}),
  };
}

export function emitWhatsAppTrackingEvent(
  payload: WhatsAppClickPayload,
  transport?: {
    sendBeacon?: (url: string, data: BodyInit) => boolean;
    fetchFn?: typeof fetch;
    endpoint?: string;
  }
): boolean {
  const endpoint = transport?.endpoint || '/api/track/whatsapp';
  let body: string;
  try {
    body = JSON.stringify(payload);
    if (body.length > 2048) return false;
  } catch {
    return false;
  }

  try {
    const beacon = transport?.sendBeacon ?? (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function' ? navigator.sendBeacon.bind(navigator) : undefined);
    if (beacon) {
      const sent = beacon(endpoint, new Blob([body], { type: 'application/json' }));
      if (sent) return true;
    }
  } catch {}

  try {
    const fetchFn = transport?.fetchFn ?? (typeof fetch === 'function' ? fetch.bind(globalThis) : undefined);
    if (fetchFn) {
      fetchFn(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        credentials: 'same-origin',
      }).catch(() => {});
      return true;
    }
  } catch {}

  return false;
}

export function handleWhatsAppNavigationEvent(
  anchor: HTMLAnchorElement,
  config: WhatsAppClientConfig,
  envOpts?: { doc?: Document; win?: Window; nav?: Navigator; transport?: Parameters<typeof emitWhatsAppTrackingEvent>[1] }
): { tracked: boolean; referenceId: string | null; updatedUrl: string } {
  if (!config.enabled) {
    return { tracked: false, referenceId: null, updatedUrl: anchor.href };
  }
  if (isChatbotHandoverElement(anchor)) {
    return { tracked: false, referenceId: null, updatedUrl: anchor.href };
  }
  const consentGranted = hasWhatsAppTrackingConsent(config, envOpts);
  if (!consentGranted) {
    return { tracked: false, referenceId: null, updatedUrl: anchor.href };
  }

  const win = envOpts?.win ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = envOpts?.doc ?? (typeof document !== 'undefined' ? document : undefined);
  const eventId = generateClientEventId();
  const referenceId = generateClientReferenceId();

  const baseHref = originalHrefCache.get(anchor) || anchor.getAttribute('href') || anchor.href;
  if (!originalHrefCache.has(anchor)) {
    originalHrefCache.set(anchor, baseHref);
  }

  let updatedUrl = baseHref;
  if (config.referenceEnabled) {
    updatedUrl = appendReferenceToWhatsAppUrl(baseHref, referenceId);
    if (updatedUrl !== baseHref) {
      anchor.href = updatedUrl;
      if (typeof setTimeout === 'function') {
        setTimeout(() => {
          anchor.href = baseHref;
        }, 150);
      }
    }
  }

  const payload = buildClickPayload({
    element: anchor,
    config,
    pathname: win?.location?.pathname || '/',
    referrer: doc?.referrer || '',
    host: win?.location?.host || '',
    consentGranted,
    consentWithdrawn: isWhatsAppTrackingWithdrawn(envOpts),
    eventId,
    referenceId,
  });

  emitWhatsAppTrackingEvent(payload, envOpts?.transport);
  return { tracked: true, referenceId, updatedUrl };
}

export function setWhatsAppTrackingConsent(granted: boolean | null): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    if (granted === true) {
      (window as any).__STL_WA_CONSENT_GRANTED = true;
      document.documentElement?.setAttribute('data-stl-wa-consent', 'granted');
      window.localStorage?.setItem('stl_wa_consent', 'granted');
    } else if (granted === false) {
      (window as any).__STL_WA_CONSENT_GRANTED = false;
      document.documentElement?.setAttribute('data-stl-wa-consent', 'denied');
      window.localStorage?.setItem('stl_wa_consent', 'denied');
    } else {
      delete (window as any).__STL_WA_CONSENT_GRANTED;
      document.documentElement?.removeAttribute('data-stl-wa-consent');
      window.localStorage?.removeItem('stl_wa_consent');
    }
    if (typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('stl:wa-consent-changed', { detail: { granted } }));
    }
  } catch {}
}

export function initWhatsAppConsentUi(config: WhatsAppClientConfig): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (!config.enabled || !config.consentRequired) return;

  const banner = document.getElementById('stl-wa-consent-banner');
  if (!banner) return;

  const statusEl = document.getElementById('stl-wa-consent-status');
  const acceptBtn = document.getElementById('stl-wa-consent-accept') as HTMLButtonElement | null;
  const refuseBtn = document.getElementById('stl-wa-consent-refuse') as HTMLButtonElement | null;
  const withdrawBtn = document.getElementById('stl-wa-consent-withdraw') as HTMLButtonElement | null;
  const closeBtn = document.getElementById('stl-wa-consent-close') as HTMLButtonElement | null;
  const manageBtn = document.getElementById('stl-wa-consent-manage') as HTMLButtonElement | null;

  let manualOpen = false;

  const syncUi = (openBanner?: boolean) => {
    const state = getWhatsAppConsentState();
    banner.setAttribute('data-consent-state', state);

    if (statusEl) {
      const attrMap: Record<WhatsAppConsentState, string> = {
        unset: 'data-status-pending',
        granted: 'data-status-accepted',
        denied: 'data-status-refused',
        signal: 'data-status-signal',
      };
      const text = banner.getAttribute(attrMap[state]) || '';
      if (text) statusEl.textContent = text;
    }

    if (acceptBtn) {
      const hideAccept = state === 'signal' || state === 'granted';
      acceptBtn.disabled = state === 'signal';
      acceptBtn.classList.toggle('hidden', hideAccept);
    }
    if (refuseBtn) {
      refuseBtn.classList.toggle('hidden', state !== 'unset');
    }
    if (withdrawBtn) {
      withdrawBtn.classList.toggle('hidden', state !== 'granted');
    }
    if (closeBtn) {
      const allowHide = manualOpen || state !== 'unset';
      closeBtn.classList.toggle('hidden', !allowHide);
    }

    if (openBanner === true) {
      banner.classList.remove('hidden');
    } else if (openBanner === false) {
      banner.classList.add('hidden');
    } else if (!manualOpen) {
      banner.classList.toggle('hidden', state !== 'unset');
    }
  };

  acceptBtn?.addEventListener('click', () => {
    manualOpen = false;
    setWhatsAppTrackingConsent(true);
    syncUi(false);
  });

  refuseBtn?.addEventListener('click', () => {
    manualOpen = false;
    setWhatsAppTrackingConsent(false);
    syncUi(false);
  });

  withdrawBtn?.addEventListener('click', () => {
    manualOpen = true;
    setWhatsAppTrackingConsent(false);
    syncUi(true);
  });

  closeBtn?.addEventListener('click', () => {
    manualOpen = false;
    banner.classList.add('hidden');
  });

  manageBtn?.addEventListener('click', () => {
    manualOpen = true;
    syncUi(true);
  });

  window.addEventListener('stl:wa-consent-changed', () => {
    syncUi(manualOpen ? true : undefined);
  });

  syncUi();
}

export function initWhatsAppClickTracking(config: WhatsAppClientConfig): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  (window as any).__stlSetWhatsAppTrackingConsent = setWhatsAppTrackingConsent;
  (window as any).__stlTrackWhatsAppAction = (opts: { ctaSource: string; url: string; element?: Element | null }) => {
    try {
      if (!config.enabled) return { tracked: false, referenceId: null, updatedUrl: opts.url };
      const consentGranted = hasWhatsAppTrackingConsent(config);
      if (!consentGranted) return { tracked: false, referenceId: null, updatedUrl: opts.url };

      const eventId = generateClientEventId();
      const referenceId = generateClientReferenceId();
      const updatedUrl = config.referenceEnabled
        ? appendReferenceToWhatsAppUrl(opts.url, referenceId)
        : opts.url;

      const payload = buildClickPayload({
        element: opts.element ?? null,
        ctaSource: opts.ctaSource,
        config,
        pathname: window.location.pathname,
        referrer: document.referrer,
        host: window.location.host,
        consentGranted,
        consentWithdrawn: isWhatsAppTrackingWithdrawn(),
        eventId,
        referenceId,
      });

      emitWhatsAppTrackingEvent(payload);
      return { tracked: true, referenceId, updatedUrl };
    } catch {
      return { tracked: false, referenceId: null, updatedUrl: opts.url };
    }
  };

  if (!config.enabled) return;

  initWhatsAppConsentUi(config);

  document.addEventListener(
    'click',
    (event) => {
      try {
        const target = event.target as Element | null;
        const anchor = target?.closest?.('a[href^="https://wa.me/"]') as HTMLAnchorElement | null;
        if (!anchor) return;
        handleWhatsAppNavigationEvent(anchor, config);
      } catch {
        // Tracking must never block native WhatsApp navigation
      }
    },
    true
  );
}
