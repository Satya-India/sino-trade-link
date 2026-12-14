import type { LocaleCode } from './i18n';

export interface WhatsAppConsentCopy {
  title: string;
  description: string;
  privacyLinkLabel: string;
  acceptBtn: string;
  refuseBtn: string;
  withdrawBtn: string;
  manageBtn: string;
  closeLabel: string;
  statusPending: string;
  statusAccepted: string;
  statusRefused: string;
  statusSignal: string;
}

export const WA_CONSENT_COPY: Record<LocaleCode, WhatsAppConsentCopy> = {
  en: {
    title: 'Optional WhatsApp Inquiry Matching',
    description:
      'With your permission, clicking WhatsApp records first-party page, category, country corridor, recognized product term, and a temporary Reference ID (retained up to 90 days) to help match your inquiry. Optional: refusing never blocks WhatsApp, we use no cookies or device IDs, and we never read your WhatsApp chats.',
    privacyLinkLabel: 'Privacy Policy',
    acceptBtn: 'Accept Optional Matching',
    refuseBtn: 'Refuse',
    withdrawBtn: 'Withdraw & Disable',
    manageBtn: 'Inquiry Tracking Settings',
    closeLabel: 'Hide preferences',
    statusPending: 'Current status: Disabled (no consent saved)',
    statusAccepted: 'Current status: Enabled (optional inquiry matching)',
    statusRefused: 'Current status: Disabled (refused or withdrawn)',
    statusSignal: 'Current status: Disabled by browser privacy signal (GPC/DNT)',
  },
  es: {
    title: 'Seguimiento Opcional de Consultas por WhatsApp',
    description:
      'Con su permiso, al pulsar WhatsApp registramos datos propios mínimos (página, categoría, corredor, término de catálogo reconocido y un ID de referencia temporal, hasta 90 días) para asociar su consulta. Es opcional: rechazarlo no bloquea WhatsApp, no usamos cookies ni leemos sus chats.',
    privacyLinkLabel: 'Política de Privacidad',
    acceptBtn: 'Aceptar Seguimiento Opcional',
    refuseBtn: 'Rechazar',
    withdrawBtn: 'Retirar y Desactivar',
    manageBtn: 'Preferencias de Seguimiento',
    closeLabel: 'Ocultar preferencias',
    statusPending: 'Estado actual: Desactivado (sin consentimiento guardado)',
    statusAccepted: 'Estado actual: Activado (asociación opcional de consultas)',
    statusRefused: 'Estado actual: Desactivado (rechazado o retirado)',
    statusSignal: 'Estado actual: Desactivado por señal de privacidad del navegador (GPC/DNT)',
  },
  pt: {
    title: 'Registro Opcional de Consultas no WhatsApp',
    description:
      'Com sua permissão, clicar no WhatsApp registra dados próprios mínimos (página, categoria, corredor de país, termo de catálogo reconhecido e um ID de referência temporário, mantido por até 90 dias) para associar sua solicitação. É opcional: recusar não bloqueia o WhatsApp, não usamos cookies nem lemos suas conversas.',
    privacyLinkLabel: 'Política de Privacidade',
    acceptBtn: 'Aceitar Registro Opcional',
    refuseBtn: 'Recusar',
    withdrawBtn: 'Retirar e Desativar',
    manageBtn: 'Preferências de Rastreamento',
    closeLabel: 'Ocultar preferências',
    statusPending: 'Status atual: Desativado (sem consentimento salvo)',
    statusAccepted: 'Status atual: Ativado (registro opcional de consultas)',
    statusRefused: 'Status atual: Desativado (recusado ou retirado)',
    statusSignal: 'Status atual: Desativado pelo sinal de privacidade do navegador (GPC/DNT)',
  },
  fr: {
    title: 'Suivi Optionnel des Demandes WhatsApp',
    description:
      'Avec votre accord, un clic sur WhatsApp enregistre des données internes minimales (page, catégorie, corridor pays, terme catalogue reconnu et un identifiant de référence temporaire, conservé jusqu’à 90 jours) pour associer votre demande. Facultatif : refuser ne bloque pas WhatsApp, sans cookies ni accès à vos discussions.',
    privacyLinkLabel: 'Politique de Confidentialité',
    acceptBtn: 'Accepter le Suivi Optionnel',
    refuseBtn: 'Refuser',
    withdrawBtn: 'Retirer et Désactiver',
    manageBtn: 'Paramètres de Suivi',
    closeLabel: 'Masquer les préférences',
    statusPending: 'Statut actuel : Désactivé (aucun consentement enregistré)',
    statusAccepted: 'Statut actuel : Activé (association optionnelle des demandes)',
    statusRefused: 'Statut actuel : Désactivé (refusé ou retiré)',
    statusSignal: 'Statut actuel : Désactivé par le signal de confidentialité du navigateur (GPC/DNT)',
  },
  de: {
    title: 'Optionale WhatsApp-Anfragenzuordnung',
    description:
      'Mit Ihrer Einwilligung erfasst ein Klick auf WhatsApp minimale Erstanbieterdaten (Seite, Kategorie, Länderkorridor, erkannter Katalogbegriff und eine temporäre Referenz-ID, bis zu 90 Tage gespeichert) zur Zuordnung Ihrer Anfrage. Freiwillig: Ablehnen blockiert WhatsApp nicht, ohne Cookies und ohne Zugriff auf Ihre Chats.',
    privacyLinkLabel: 'Datenschutzerklärung',
    acceptBtn: 'Optionale Zuordnung Akzeptieren',
    refuseBtn: 'Ablehnen',
    withdrawBtn: 'Widerrufen & Deaktivieren',
    manageBtn: 'Tracking-Einstellungen',
    closeLabel: 'Einstellungen ausblenden',
    statusPending: 'Aktueller Status: Deaktiviert (keine Einwilligung gespeichert)',
    statusAccepted: 'Aktueller Status: Aktiviert (optionale Anfragenzuordnung)',
    statusRefused: 'Aktueller Status: Deaktiviert (abgelehnt oder widerrufen)',
    statusSignal: 'Aktueller Status: Durch Browser-Datenschutzsignal (GPC/DNT) deaktiviert',
  },
  ar: {
    title: 'تتبع اختياري لاستفسارات واتساب',
    description:
      'بموافقتك، يؤدي النقر على واتساب إلى تسجيل بيانات أساسية من الطرف الأول فقط (الصفحة، الفئة، ممر الدولة، مصطلح كتالوج معروف، ومعرّف مرجعي مؤقت يُحفظ حتى 90 يومًا) للمساعدة في مطابقة طلبك. هذا اختياري تمامًا: الرفض لا يمنع استخدام واتساب، ولا نستخدم ملفات تعريف الارتباط ولا نطلع على محادثاتك.',
    privacyLinkLabel: 'سياسة الخصوصية',
    acceptBtn: 'قبول المطابقة الاختيارية',
    refuseBtn: 'رفض',
    withdrawBtn: 'سحب الموافقة وتعطيل',
    manageBtn: 'إعدادات تتبع الاستفسارات',
    closeLabel: 'إخفاء التفضيلات',
    statusPending: 'الحالة الحالية: معطّل (لا توجد موافقة محفوظة)',
    statusAccepted: 'الحالة الحالية: مفعّل (مطابقة اختيارية للاستفسارات)',
    statusRefused: 'الحالة الحالية: معطّل (مرفوض أو مسحوب)',
    statusSignal: 'الحالة الحالية: معطّل تلقائيًا عبر إشارة الخصوصية في المتصفح (GPC/DNT)',
  },
  ru: {
    title: 'Добровольный учёт обращений в WhatsApp',
    description:
      'С вашего согласия нажатие на WhatsApp фиксирует минимальный контекст (страница, категория, страна, распознанный термин каталога и временный код Reference ID со сроком хранения до 90 дней) для сопоставления запроса. Это необязательно: отказ не ограничивает доступ к WhatsApp, без cookie и без чтения переписки.',
    privacyLinkLabel: 'Политика конфиденциальности',
    acceptBtn: 'Разрешить учёт обращений',
    refuseBtn: 'Отказаться',
    withdrawBtn: 'Отозвать и отключить',
    manageBtn: 'Настройки учёта запросов',
    closeLabel: 'Скрыть панель',
    statusPending: 'Текущий статус: Отключено (согласие не дано)',
    statusAccepted: 'Текущий статус: Включено (добровольное сопоставление запросов)',
    statusRefused: 'Текущий статус: Отключено (отказ или отзыв согласия)',
    statusSignal: 'Текущий статус: Отключено сигналом конфиденциальности браузера (GPC/DNT)',
  },
  it: {
    title: 'Tracciamento Opzionale Richieste WhatsApp',
    description:
      'Con il tuo consenso, il clic su WhatsApp registra dati minimi di prima parte (pagina, categoria, corridoio paese, termine di catalogo riconosciuto e un ID di riferimento temporaneo, conservato fino a 90 giorni) per associare la richiesta. È facoltativo: il rifiuto non blocca WhatsApp, senza cookie né accesso alle tue chat.',
    privacyLinkLabel: 'Informativa sulla Privacy',
    acceptBtn: 'Accetta Associazione Opzionale',
    refuseBtn: 'Rifiuta',
    withdrawBtn: 'Revoca e Disattiva',
    manageBtn: 'Impostazioni di Tracciamento',
    closeLabel: 'Nascondi preferenze',
    statusPending: 'Stato attuale: Disattivato (nessun consenso salvato)',
    statusAccepted: 'Stato attuale: Attivato (associazione opzionale richieste)',
    statusRefused: 'Stato attuale: Disattivato (rifiutato o revocato)',
    statusSignal: 'Stato attuale: Disattivato dal segnale privacy del browser (GPC/DNT)',
  },
};

export function getWhatsAppConsentCopy(locale: string | undefined): WhatsAppConsentCopy {
  const normalized = (locale || 'en').toLowerCase() as LocaleCode;
  return WA_CONSENT_COPY[normalized] ?? WA_CONSENT_COPY.en;
}
