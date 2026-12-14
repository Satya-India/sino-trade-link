import { characterCount, INPUT_CHARACTER_LIMIT, inputLimitMessage, validateInput } from '../lib/text-policy.mjs';
/**
 * Zero-dependency lazy-loaded Sino Trade Link Customer Assistant Panel.
 * Uses only pure DOM manipulation (no React bundle overhead), calls signed /api/chat proxy,
 * renders supplier directory cards cleanly with listed vs. verified labels, and preserves
 * normal site navigation + inquiry handoffs.
 */

interface SupplierCard {
  id?: string;
  name: string;
  boothLocation?: string;
  listingBadge?: string;
  matchQuality?: string;
  alternativeLabel?: string;
  description?: string | null;
  url?: string;
}

const HEADER_COPY: Record<string, { title: string; subtitle: string; notice: string }> = {
  en: {
    title: 'Sino Trade Link AI Sourcing Assistant',
    subtitle: 'AI System (EU AI Act Art. 50) · Directory Discovery Reference',
    notice: 'You are interacting with an automated AI system. Outputs are informational estimates only.',
  },
  es: {
    title: 'Asistente de Compras con IA · Sino Trade Link',
    subtitle: 'Sistema de IA (Art. 50 Ley de IA de la UE) · Referencia del Directorio',
    notice: 'Está interactuando con un sistema de IA automatizado. Las respuestas son solo informativas.',
  },
  pt: {
    title: 'Assistente de Compras com IA · Sino Trade Link',
    subtitle: 'Sistema de IA (Art. 50 AI Act da UE) · Referência do Diretório',
    notice: 'Você está interagindo com um sistema de IA automatizado. As respostas são apenas informativas.',
  },
  fr: {
    title: 'Assistant Sourcing IA · Sino Trade Link',
    subtitle: 'Système d’IA (Art. 50 AI Act UE) · Référence Annuaire',
    notice: 'Vous interagissez avec un système d’IA automatisé. Les réponses sont fournies à titre indicatif.',
  },
  de: {
    title: 'Sino Trade Link KI-Einkaufsassistent',
    subtitle: 'KI-System (EU AI Act Art. 50) · Verzeichnis-Orientierung',
    notice: 'Sie interagieren mit einem automatisierten KI-System. Antworten dienen nur zur Orientierung.',
  },
  ar: {
    title: 'مساعد التوريد بالذكاء الاصطناعي · Sino Trade Link',
    subtitle: 'نظام ذكاء اصطناعي (المادة 50 من قانون الذكاء الاصطناعي الأوروبي) · مرجع الدليل',
    notice: 'أنت تتفاعل مع نظام ذكاء اصطناعي آلي. الردود استرشادية فقط ولا تُعد عرضاً ملزماً.',
  },
  ru: {
    title: 'ИИ-помощник по закупкам · Sino Trade Link',
    subtitle: 'Система ИИ (ст. 50 EU AI Act) · Справочный каталог',
    notice: 'Вы взаимодействуете с автоматизированной системой ИИ. Ответы носят справочный характер.',
  },
  it: {
    title: 'Assistente Acquisti IA · Sino Trade Link',
    subtitle: 'Sistema di IA (Art. 50 AI Act UE) · Riferimento Catalogo',
    notice: 'Stai interagendo con un sistema di IA automatizzato. Le risposte hanno scopo puramente informativo.',
  },
};

const AI_REPLY_BADGE: Record<string, string> = {
  en: 'AI-generated · Non-binding estimate',
  es: 'Generado por IA · Estimación no vinculante',
  pt: 'Gerado por IA · Estimativa não vinculativa',
  fr: 'Généré par IA · Estimation non contractuelle',
  de: 'KI-generiert · Unverbindliche Schätzung',
  ar: 'مُنشأ بالذكاء الاصطناعي · تقدير غير ملزم',
  ru: 'Создано ИИ · Не является офертой',
  it: 'Generato da IA · Stima non vincolante',
};

const WELCOME: Record<string, string> = {
  en: 'Hi! You are chatting with Sino Trade Link AI, an automated AI assistant. Tell me what product or supplier you are looking for in China, and I can help search our market directory for reference or connect you with our Yiwu team. Directory inclusion does not imply a commercial partnership or independent verification, and AI outputs are non-binding estimates.',
  es: '¡Hola! Está conversando con Sino Trade Link IA, un asistente de inteligencia artificial. Dígame qué producto busca en China y puedo buscar referencias en nuestro directorio o conectar con nuestro equipo en Yiwu. La inclusión en el directorio es solo referencial y las respuestas de IA son estimaciones no vinculantes.',
  pt: 'Olá! Você está conversando com a IA da Sino Trade Link, um assistente de inteligência artificial. Diga qual produto procura na China e posso buscar referências no diretório ou ajudar a preparar seu resumo para nossa equipe em Yiwu. As listagens são apenas de referência e as respostas de IA são estimativas não vinculantes.',
  fr: 'Bonjour ! Vous échangez avec Sino Trade Link IA, un assistant d’intelligence artificielle. Indiquez le produit recherché en Chine pour consulter des fiches de référence de l’annuaire et préparer votre demande pour notre équipe à Yiwu. L’inscription à l’annuaire est indicative et les réponses de l’IA sont des estimations non contractuelles.',
  de: 'Hallo! Sie chatten mit Sino Trade Link KI, einem automatisierten KI-Assistenten. Nennen Sie mir das gesuchte Produkt für eine Referenzsuche im Marktverzeichnis oder die Vorbereitung Ihrer Anfrage an unser Team in Yiwu. Verzeichniseinträge dienen nur zur Orientierung und KI-Antworten sind unverbindliche Schätzungen.',
  ar: 'مرحباً! أنت تتحدث الآن مع مساعد الذكاء الاصطناعي من Sino Trade Link. أخبرني بالمنتج الذي تبحث عنه في الصين للمساعدة في البحث في دليل السوق كمرجع وتجهيز طلبك لفريقنا في إيوو. القوائم للاستدلال فقط وردود الذكاء الاصطناعي تقديرات غير ملزمة.',
  ru: 'Здравствуйте! Вы общаетесь с ИИ-помощником Sino Trade Link. Укажите интересующий товар для поиска справочных профилей в каталоге и подготовки запроса для нашей команды в Иу. Записи каталога носят справочный характер, а ответы ИИ не являются офертой.',
  it: 'Ciao! Stai chattando con Sino Trade Link IA, un assistente di intelligenza artificiale. Dimmi quale prodotto cerchi in Cina per cercare riferimenti nel catalogo e preparare la tua richiesta per il nostro team di Yiwu. Le schede sono solo indicative e le risposte dell’IA sono stime non vincolanti.',
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountSinoChatPanel(
  root: HTMLElement,
  opts: { locale?: string; onMinimize?: () => void; onReopenReady?: (fn: () => void) => void }
) {
  let lang = opts.locale || 'en';
  let loading = false;
  let pending: { text: string; requestId: string } | undefined;
  let draft: Record<string, string> = {};
  let items: Array<{ product: string; quantity?: string }> = [];
  let remainingMessages = 5;
  let limitReached = false;
  try {
    const saved = JSON.parse(localStorage.getItem('stl_chat_state_v1') || '{}');
    if (!saved.exp || Date.now() < saved.exp) {
      if (typeof saved.remainingMessages === 'number') remainingMessages = saved.remainingMessages;
      if (typeof saved.limitReached === 'boolean') limitReached = saved.limitReached;
    }
  } catch {}

  const aside = el(
    'aside',
    'fixed bottom-4 left-3 right-3 sm:left-6 sm:right-auto sm:w-[25.5rem] z-[70] rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden font-sans text-slate-900'
  );
  aside.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  aside.setAttribute('aria-label', 'Sino Trade Link Sourcing Assistant');

  // Header
  const headerUi = HEADER_COPY[lang] || HEADER_COPY.en;
  const header = el('div', 'bg-[#0f172a] text-white px-4 py-3 flex items-center justify-between border-b border-sky-400/50');
  const titleWrap = el('div', 'min-w-0');
  titleWrap.append(
    el('div', 'font-bold text-sm truncate', headerUi.title),
    el('div', 'text-[11px] text-sky-300 truncate', headerUi.subtitle)
  );
  const closeBtn = el('button', 'text-xs px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer', '✕');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Minimize sourcing assistant');
  closeBtn.onclick = () => {
    aside.hidden = true;
    opts.onMinimize?.();
  };
  opts.onReopenReady?.(() => {
    aside.hidden = false;
  });
  const counterBadge = el('span', 'text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-200', `${remainingMessages}/5`);
  const headerRight = el('div', 'flex items-center gap-2 shrink-0');
  headerRight.append(counterBadge, closeBtn);
  header.append(titleWrap, headerRight);

  // EU AI Act Art. 50(1) First-Interaction Disclosure Bar
  const aiNoticeBar = el(
    'div',
    'px-3 py-1.5 bg-sky-50 border-b border-sky-200 text-[11px] text-slate-700 leading-snug'
  );
  aiNoticeBar.setAttribute('data-testid', 'stl-ai-disclosure');
  aiNoticeBar.textContent = headerUi.notice;

  // Human channels + Directory bar
  const bar = el('div', 'px-3 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5 text-[11px]');
  const dirLocPrefix = lang && lang !== 'en' && lang !== 'zh' ? `/${lang}` : '';
  const mkLink = (label: string, href: string, cls: string, ext = false, trackChan = '') => {
    const a = el('a', cls, label);
    a.href = href;
    if (ext) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    if (trackChan) {
      if (trackChan === 'whatsapp') {
        a.setAttribute('data-wa-chatbot-handover', 'true');
      }
      a.onclick = () => {
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'handover-click', locale: lang, channel: trackChan }),
          keepalive: true,
        }).catch(() => {});
      };
    }
    return a;
  };
  bar.append(
    mkLink('Directory', `${dirLocPrefix}/directory`, 'px-2 py-1 rounded-full bg-white border border-slate-200 font-semibold text-slate-800'),
    mkLink('Market Map', '/market-map', 'px-2 py-1 rounded-full bg-white border border-slate-200 font-semibold text-slate-700'),
    mkLink('OEM & Freight Guide', '/sourcing-guide', 'px-2 py-1 rounded-full bg-white border border-slate-200 font-semibold text-slate-700'),
    mkLink('Inquire on WhatsApp', 'https://wa.me/8613482725985', 'px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-semibold text-emerald-800', true, 'whatsapp'),
    mkLink('Email Desk', 'mailto:support@sinotradelink.com', 'px-2 py-1 rounded-full bg-white border border-slate-200 font-semibold text-slate-700', false, 'email')
  );

  // Stream
  const stream = el('div', 'h-72 overflow-y-auto p-3 space-y-2.5 text-sm bg-slate-50/70');
  const draftSummary = el('div', 'hidden px-3 py-1.5 bg-sky-50 border-t border-sky-200 text-[11px] text-slate-700 flex items-center justify-between gap-2');
  const draftText = el('span', 'truncate font-medium');
  const downloadBtn = el('button', 'shrink-0 px-2 py-0.5 rounded bg-white border border-sky-300 font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer', 'Save Brief (.txt)');
  downloadBtn.type = 'button';
  downloadBtn.onclick = () => {
    const lines = [
      'Sino Trade Link | China Sourcing Brief (Draft — Not Auto-Submitted)',
      ...items.map((it, i) => `Item ${i + 1}: ${it.product}${it.quantity ? ' · ' + it.quantity : ''}`),
      ...Object.entries(draft).map(([k, v]) => `${k}: ${v}`),
      '\nNext step: Browse sinotradelink.com/directory or message WhatsApp +86 134 8272 5985.',
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sino-trade-link-brief.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  draftSummary.append(draftText, downloadBtn);

  function addMessage(text: string, mine: boolean, suppliers: SupplierCard[] = [], isWelcome = false) {
    const bubble = el(
      'div',
      `p-2.5 rounded-xl max-w-[92%] ${mine ? 'ml-auto bg-[#0f172a] text-white' : 'bg-white border border-slate-200 text-slate-900 shadow-xs'}`
    );
    const body = el('div', 'whitespace-pre-wrap leading-relaxed', text);
    bubble.append(body);

    if (!mine && !isWelcome) {
      const badge = el(
        'div',
        'mt-2 pt-1.5 border-t border-slate-100 text-[10px] font-medium text-slate-500',
        AI_REPLY_BADGE[lang] || AI_REPLY_BADGE.en
      );
      badge.setAttribute('data-testid', 'stl-ai-reply-badge');
      bubble.append(badge);
    }

    if (suppliers.length > 0) {
      const list = el('div', 'mt-2 grid grid-cols-1 gap-1.5');
      for (const sup of suppliers.slice(0, 4)) {
        const card = el(
          'a',
          'block rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs hover:border-[#075E54] transition'
        );
        card.href = sup.url || '/directory';
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const topRow = el('div', 'flex items-center justify-between gap-2');
        topRow.append(el('div', 'font-bold text-slate-900 truncate', sup.name));
        const badgeLabel =
          sup.matchQuality === 'alternative-material'
            ? 'Alternative material'
            : sup.matchQuality === 'alternative-spec'
              ? 'Spec alternative'
              : sup.matchQuality === 'related-match'
                ? 'Spec unconfirmed'
                : 'Exact match';
        const badgeCls =
          sup.matchQuality === 'alternative-material' || sup.matchQuality === 'alternative-spec'
            ? 'shrink-0 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-800'
            : sup.matchQuality === 'related-match'
              ? 'shrink-0 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-[10px] font-semibold text-slate-700'
              : 'shrink-0 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-800';
        topRow.append(el('span', badgeCls, badgeLabel));
        card.append(topRow);

        const sub = [sup.boothLocation, sup.listingBadge].filter(Boolean).join(' · ');
        card.append(el('div', 'text-[10.5px] text-slate-600 mt-0.5', sub));
        if (sup.alternativeLabel) {
          card.append(el('div', 'text-[10px] text-amber-700 mt-0.5', sup.alternativeLabel));
        } else if (sup.description) {
          card.append(el('div', 'text-[10.5px] text-slate-500 mt-0.5 truncate', sup.description));
        }
        list.append(card);
      }
      bubble.append(list);
    }

    stream.append(bubble);
    stream.scrollTop = stream.scrollHeight;
  }

  addMessage(WELCOME[lang] || WELCOME.en, false, [], true);

  // Form
  const form = el('form', 'p-2.5 border-t border-slate-200 flex gap-2 bg-white');
  const input = el(
    'input',
    'flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#075E54]'
  );
  input.type = 'text';
  input.placeholder = 'Products, material, quantity, destination...';
  input.setAttribute('aria-label', 'Message Sino Trade Link assistant');
  const sendBtn = el(
    'button',
    'rounded-lg bg-[#075E54] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#05473f] disabled:opacity-50 cursor-pointer',
    'Send'
  );
  sendBtn.type = 'submit';
  input.disabled = limitReached;
  sendBtn.disabled = limitReached;
  form.append(input, sendBtn);
  const characterStatus = el('div', '', '0/900');
  characterStatus.style.cssText = 'padding:2px 12px 6px;font-size:11px;color:#64748b';
  characterStatus.setAttribute('aria-live', 'polite');
  function updateCharacterStatus() {
    const count = characterCount(input.value);
    characterStatus.textContent = count > INPUT_CHARACTER_LIMIT
      ? `${count}/900 — ${inputLimitMessage(lang)}` : `${count}/900`;
    characterStatus.style.color = count > INPUT_CHARACTER_LIMIT ? '#b91c1c' : '#64748b';
    sendBtn.disabled = loading || limitReached || count > INPUT_CHARACTER_LIMIT;
  }
  input.addEventListener('input', updateCharacterStatus);

  function syncSessionUi(rem: number, reached: boolean) {
    remainingMessages = reached ? 0 : rem;
    limitReached = reached;
    counterBadge.textContent = `${remainingMessages}/5`;
    input.disabled = reached;
    sendBtn.disabled = loading || reached;
    try { localStorage.setItem('stl_chat_state_v1', JSON.stringify({ remainingMessages, limitReached, exp: Date.now() + 12 * 3600 * 1000 })); } catch {}
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const ch = new BroadcastChannel('stl_chat_sync');
    ch.onmessage = (ev) => {
      if (typeof ev.data?.remainingMessages === 'number') {
        syncSessionUi(ev.data.remainingMessages, Boolean(ev.data.limitReached));
      }
    };
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || loading || limitReached) return;
    if (validateInput(input.value, lang)) { updateCharacterStatus(); return; }
    const retry = pending?.text === text;
    const requestId = retry ? pending!.requestId : crypto.randomUUID();
    pending = { text, requestId };
    input.value = '';
    updateCharacterStatus();
    if (!retry) addMessage(text, true);
    loading = true;
    sendBtn.disabled = true;
    const statusPill = el('div', 'text-xs text-slate-500 px-1', 'Searching supplier directory…');
    stream.append(statusPill);
    stream.scrollTop = stream.scrollHeight;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale: lang,
          message: text,
          requestId,
          draft,
          items,
        }),
      });
      const data = (await res.json()) as any;
      const reached = Boolean(data.sessionLimitReached || data.limitReached);
      const retryable = !reached && (res.status === 429 || res.status >= 500 || data.reason === 'REQUEST_IN_PROGRESS');
      if (!retryable) pending = undefined;
      if (retryable && !input.value) input.value = text;
      const nextRem = (res.ok || reached) && typeof data.remainingMessages === 'number'
        ? data.remainingMessages : remainingMessages;
      syncSessionUi(nextRem, reached);
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('stl_chat_sync');
        ch.postMessage({ remainingMessages: reached ? 0 : nextRem, limitReached: reached });
        ch.close();
      }
      if (data.language) {
        lang = data.language;
        aside.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      }
      if (data.conversationState?.draft) {
        draft = data.conversationState.draft;
        items = data.conversationState.items || [];
      } else if (data.fields && typeof data.fields === 'object') {
        draft = { ...draft, ...data.fields };
      }
      if (!data.conversationState && Array.isArray(data.items) && data.items.length) {
        items = [...items, ...data.items].slice(0, 10);
      }
      const draftParts = [
        items.length ? `${items.length} item(s)` : draft.product,
        draft.quantity,
        draft.destination,
      ].filter(Boolean);
      if (draftParts.length) {
        draftText.textContent = `Draft: ${draftParts.join(' · ')}`;
        draftSummary.classList.remove('hidden');
      }

      statusPill.remove();
      addMessage(
        data.replyText || data.adaptiveFollow || data.error || 'Share product specs, quantity, and destination.',
        false,
        Array.isArray(data.catalogResult?.inCatalogMatches) ? data.catalogResult.inCatalogMatches : []
      );
    } catch {
      if (!input.value) input.value = text;
      statusPill.remove();
      addMessage('Assistant is temporarily unavailable. Browse /directory or message WhatsApp +86 134 8272 5985 above.', false);
    } finally {
      loading = false;
      updateCharacterStatus();
    }
  };

  aside.append(header, aiNoticeBar, bar, stream, draftSummary, form, characterStatus);
  root.replaceChildren(aside);
}
