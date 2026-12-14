import type { LocaleCode } from './i18n';
import type { LegalConfig } from './legal';

export type LegalSlug = 'privacy' | 'terms' | 'refund' | 'takedown';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface TranslatedLegalDoc {
  badge: string;
  title: string;
  seoDescription: string;
  reviewNotice: string;
  sections: LegalSection[];
}

export interface LegalUiLabels {
  selectorLabel: string;
  policyVersion: string;
  operator: string;
  reviewBannerTitle: string;
  links: Record<LegalSlug, string>;
  eraseHeading: string;
  eraseIntro: string;
  eraseEmailLabel: string;
  eraseIdLabel: string;
  eraseConfirmLabel: string;
  eraseButton: string;
}

export function resolveLegalLang(url: URL): LocaleCode {
  const q = url.searchParams.get('lang')?.toLowerCase();
  if (q === 'es' || q === 'pt' || q === 'fr' || q === 'de' || q === 'ar' || q === 'ru' || q === 'it') {
    return q;
  }
  return 'en';
}

export const LEGAL_UI_LABELS: Record<LocaleCode, LegalUiLabels> = {
  en: {
    selectorLabel: 'Read this policy in:',
    policyVersion: 'Policy Version',
    operator: 'Operator',
    reviewBannerTitle: 'Draft Legal Revision Notice',
    links: {
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      refund: 'Refund & Credits Policy',
      takedown: 'Takedown & PII Erasure',
    },
    eraseHeading: 'Self-Service Public Inquiry PII Erasure',
    eraseIntro: 'If you submitted a sourcing inquiry or supplier listing request on Sino Trade Link, you can immediately erase your personal inquiry records and consent identifiers associated with your email address below.',
    eraseEmailLabel: 'Email Address Used in Inquiry *',
    eraseIdLabel: 'Inquiry Reference ID (Optional)',
    eraseConfirmLabel: 'I confirm I am requesting permanent erasure of personal inquiry records associated with this email address.',
    eraseButton: 'Erase My Inquiry PII',
  },
  es: {
    selectorLabel: 'Leer esta política en:',
    policyVersion: 'Versión de la política',
    operator: 'Operador',
    reviewBannerTitle: 'Traducción pendiente de revisión legal y lingüística',
    links: {
      privacy: 'Política de Privacidad',
      terms: 'Términos de Servicio',
      refund: 'Política de Reembolsos y Créditos',
      takedown: 'Retiro y Eliminación de Datos',
    },
    eraseHeading: 'Eliminación Autoservicio de Datos de Consulta',
    eraseIntro: 'Si envió una consulta comercial o solicitud de directorio en Sino Trade Link, puede eliminar de inmediato sus datos de consulta y consentimiento asociados a su correo.',
    eraseEmailLabel: 'Correo utilizado en la consulta *',
    eraseIdLabel: 'ID de referencia (opcional)',
    eraseConfirmLabel: 'Confirmo que solicito la eliminación permanente de mis registros personales asociados a este correo.',
    eraseButton: 'Eliminar Mis Datos',
  },
  pt: {
    selectorLabel: 'Ler esta política em:',
    policyVersion: 'Versão da política',
    operator: 'Operadora',
    reviewBannerTitle: 'Tradução pendente de revisão jurídica e linguística',
    links: {
      privacy: 'Política de Privacidade',
      terms: 'Termos de Serviço',
      refund: 'Política de Reembolso e Créditos',
      takedown: 'Remoção e Exclusão de Dados',
    },
    eraseHeading: 'Exclusão Autônoma de Dados de Consulta',
    eraseIntro: 'Se você enviou uma solicitação comercial ou inscrição de diretório na Sino Trade Link, pode excluir imediatamente seus registros pessoais vinculados ao seu e-mail abaixo.',
    eraseEmailLabel: 'E-mail usado na consulta *',
    eraseIdLabel: 'ID de referência (opcional)',
    eraseConfirmLabel: 'Confirmo que solicito a exclusão permanente dos registros pessoais vinculados a este e-mail.',
    eraseButton: 'Excluir Meus Dados',
  },
  fr: {
    selectorLabel: 'Lire cette politique en :',
    policyVersion: 'Version de la politique',
    operator: 'Exploitant',
    reviewBannerTitle: 'Traduction en attente de révision juridique et linguistique',
    links: {
      privacy: 'Politique de confidentialité',
      terms: 'Conditions d’utilisation',
      refund: 'Politique de remboursement et crédits',
      takedown: 'Retrait et effacement des données',
    },
    eraseHeading: 'Effacement autonome des données de demande publique',
    eraseIntro: 'Si vous avez soumis une demande de sourcing ou d’inscription annuaire sur Sino Trade Link, vous pouvez effacer immédiatement vos données personnelles liées à votre adresse e-mail.',
    eraseEmailLabel: 'Adresse e-mail utilisée *',
    eraseIdLabel: 'Référence de la demande (optionnel)',
    eraseConfirmLabel: 'Je confirme demander l’effacement définitif de mes données personnelles associées à cet e-mail.',
    eraseButton: 'Effacer mes données',
  },
  de: {
    selectorLabel: 'Diese Richtlinie lesen auf:',
    policyVersion: 'Richtlinienversion',
    operator: 'Betreiber',
    reviewBannerTitle: 'Übersetzung vorbehaltlich fachlicher und rechtlicher Prüfung',
    links: {
      privacy: 'Datenschutzerklärung',
      terms: 'Nutzungsbedingungen',
      refund: 'Erstattungs- und Guthabenrichtlinie',
      takedown: 'Löschung, Berichtigung & Datenentfernung',
    },
    eraseHeading: 'Selbstbedienungs-Löschung öffentlicher Anfragedaten',
    eraseIntro: 'Wenn Sie eine Sourcing-Anfrage oder einen Verzeichniseintrag auf Sino Trade Link eingereicht haben, können Sie personenbezogene Anfragedaten zu Ihrer E-Mail-Adresse unten sofort löschen.',
    eraseEmailLabel: 'In der Anfrage verwendete E-Mail-Adresse *',
    eraseIdLabel: 'Anfrage-Referenz-ID (optional)',
    eraseConfirmLabel: 'Ich bestätige die dauerhafte Löschung meiner personenbezogenen Anfragedaten zu dieser E-Mail-Adresse.',
    eraseButton: 'Meine Daten löschen',
  },
  ar: {
    selectorLabel: 'قراءة هذه السياسة باللغة:',
    policyVersion: 'إصدار السياسة',
    operator: 'المشغّل',
    reviewBannerTitle: 'ترجمة قيد المراجعة القانونية واللغوية المتخصصة',
    links: {
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الخدمة',
      refund: 'سياسة الاسترداد والرصيد',
      takedown: 'الإزالة وتصحيح البيانات وحذفها',
    },
    eraseHeading: 'حذف البيانات الشخصية للاستفسارات العامة ذاتياً',
    eraseIntro: 'إذا قدّمت استفساراً تجارياً أو طلب إدراج على Sino Trade Link، يمكنك حذف سجلات الاستفسار ومعرّفات الموافقة المرتبطة ببريدك الإلكتروني أدناه.',
    eraseEmailLabel: 'البريد الإلكتروني المستخدم في الاستفسار *',
    eraseIdLabel: 'معرّف مرجع الاستفسار (اختياري)',
    eraseConfirmLabel: 'أؤكد طلب الحذف النهائي للسجلات الشخصية المرتبطة بهذا البريد الإلكتروني.',
    eraseButton: 'حذف بياناتي الشخصية',
  },
  ru: {
    selectorLabel: 'Читать политику на языке:',
    policyVersion: 'Версия политики',
    operator: 'Оператор',
    reviewBannerTitle: 'Перевод ожидает юридической и лингвистической проверки',
    links: {
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
      refund: 'Политика возврата и кредитов',
      takedown: 'Удаление, исправление и отзыв согласия',
    },
    eraseHeading: 'Самостоятельное удаление данных публичного запроса',
    eraseIntro: 'Если вы отправляли запрос на сайте Sino Trade Link, вы можете немедленно удалить персональные записи запроса и отметки согласия, связанные с вашим email.',
    eraseEmailLabel: 'Email, указанный в запросе *',
    eraseIdLabel: 'ID запроса (необязательно)',
    eraseConfirmLabel: 'Подтверждаю запрос на безвозвратное удаление моих персональных данных, связанных с этим email.',
    eraseButton: 'Удалить мои данные',
  },
  it: {
    selectorLabel: 'Leggi questa informativa in:',
    policyVersion: 'Versione informativa',
    operator: 'Gestore',
    reviewBannerTitle: 'Traduzione in attesa di revisione legale e linguistica',
    links: {
      privacy: 'Informativa sulla Privacy',
      terms: 'Termini di Servizio',
      refund: 'Politica di Rimborso e Crediti',
      takedown: 'Rimozione, Rettifica e Cancellazione',
    },
    eraseHeading: 'Cancellazione Autonoma Dati delle Richieste Pubbliche',
    eraseIntro: 'Se hai inviato una richiesta commerciale o una segnalazione su Sino Trade Link, puoi cancellare immediatamente i dati personali della richiesta associati al tuo indirizzo email.',
    eraseEmailLabel: 'Indirizzo email usato nella richiesta *',
    eraseIdLabel: 'ID riferimento richiesta (opzionale)',
    eraseConfirmLabel: 'Confermo la richiesta di cancellazione permanente dei dati personali associati a questa email.',
    eraseButton: 'Cancella i Miei Dati',
  },
};

function retentionBullets(lang: LocaleCode): string[] {
  switch (lang) {
    case 'es':
      return [
        'Registros del asistente AI y clics de transferencia del chatbot (chatbot.sinotradelink.com): eliminación automática verificada tras 30 días (TTL automatizado).',
        'Consultas de compradores sin éxito comercial: política de conservación de 12 meses tras la última actividad (eliminación automática aún no implementada; sujeta a revisión manual o solicitud en /takedown).',
        'Consultas comerciales activas: mientras sea comercialmente necesario para facilitar la operación.',
        'Registros CRM de comerciantes (/app): mientras la cuenta permanezca activa y sea legítimamente necesaria; los comerciantes pueden eliminar su cuenta en «Mi Perfil».',
        'Registros de consentimiento: según sea necesario para acreditar el consentimiento y cumplir obligaciones legales.',
        'Registros financieros y contractuales: conforme a los plazos legales obligatorios aplicables.',
        'Nota operativa: el seguimiento global de clics en enlaces de WhatsApp del sitio web NO está activo actualmente; su política aprobada de 90 días se implementará solo tras la revisión de la Fase 3.',
      ];
    case 'pt':
      return [
        'Sessões do assistente AI e cliques de transferência do chatbot (chatbot.sinotradelink.com): exclusão automática em 30 dias (único fluxo com expiração automática ativa).',
        'Consultas de compradores sem continuidade comercial: política de retenção de 12 meses após a última atividade (exclusão automática ainda não ativa; disponível via /takedown).',
        'Consultas comerciais ativas: enquanto comercialmente necessário.',
        'Registros CRM de comerciantes (/app): enquanto a conta estiver ativa e legitimamente necessária (com autoexclusão disponível em Meu Perfil).',
        'Registros de consentimento: pelo tempo necessário para comprovar consentimento e obrigações legais.',
        'Registros financeiros e contratuais: prazos estatutários aplicáveis.',
        'Aviso técnico: o rastreamento de cliques em WhatsApp em todo o site NÃO está ativo atualmente (previsto para futura Fase 3 com retenção de 90 dias).',
      ];
    case 'fr':
      return [
        'Sessions de l’assistant AI et clics de transfert du chatbot (chatbot.sinotradelink.com) : purge automatique après 30 jours (seul mécanisme de suppression automatique actif).',
        'Demandes d’acheteurs sans suite : politique de conservation de 12 mois après la dernière activité (suppression automatique non encore déployée ; effacement manuel ou via /takedown).',
        'Demandes commerciales actives : pendant la durée commercialement nécessaire.',
        'Dossiers CRM marchands (/app) : tant que le compte est actif et légitimement nécessaire (suppression de compte disponible dans Mon Profil).',
        'Preuves de consentement : selon les besoins pour démontrer le consentement et respecter la loi.',
        'Documents financiers et contractuels : durées légales impératives applicables.',
        'Précision importante : le suivi global des clics WhatsApp sur le site web n’est PAS actif actuellement (politique de 90 jours prévue uniquement lors de la Phase 3).',
      ];
    case 'de':
      return [
        'KI-Assistent-Sitzungen und Chatbot-Handover-Klicks (chatbot.sinotradelink.com): automatische Löschung nach 30 Tagen (derzeit die einzige aktive automatische Löschung).',
        'Erfolglose Käuferanfragen: geplante Aufbewahrung 12 Monate nach letzter Aktivität (automatische Löschung noch nicht implementiert; manuelle Löschung oder /takedown möglich).',
        'Aktive Handelsanfragen: solange geschäftlich erforderlich.',
        'Händler-CRM-Daten (/app): solange das Konto aktiv und rechtmäßig benötigt wird (Selbstlöschung unter „Mein Profil“ verfügbar).',
        'Einwilligungsnachweise: solange zum Nachweis der Einwilligung und für gesetzliche Pflichten erforderlich.',
        'Finanz- und Vertragsunterlagen: gemäß geltenden gesetzlichen Aufbewahrungsfristen.',
        'Hinweis: Website-weites WhatsApp-Klick-Tracking ist derzeit NICHT aktiv (90-Tage-Frist erst nach Prüfung und Einführung von Phase 3).',
      ];
    case 'ar':
      return [
        'جلسات المساعد الذكي ونقرات التحويل في الدردشة (chatbot.sinotradelink.com): حذف تلقائي بعد 30 يوماً (الإجراء الآلي الوحيد المفعّل حالياً).',
        'استفسارات المشترين غير المكتملة تجارياً: سياسة الاحتفاظ لمدة 12 شهراً بعد آخر نشاط (الحذف التلقائي المجدول غير مفعّل بعد؛ يتوفر الحذف اليدوي أو الذاتي عبر /takedown).',
        'الاستفسارات التجارية النشطة: طوال المدة اللازمة تجارياً.',
        'سجلات إدارة علاقات التجار (/app): ما دام الحساب نشطاً ومطلوباً بصورة مشروعة (مع خيار الحذف الذاتي للحساب).',
        'سجلات الموافقة: بالقدر اللازم لإثبات الموافقة والوفاء بالالتزامات القانونية.',
        'السجلات المالية والتعاقدية: وفق المدد النظامية والقانونية الواجبة التطبيق.',
        'تنبيه تشغيلي: تتبع نقرات روابط واتساب على مستوى الموقع غير مفعّل حالياً (تطبّق سياسة 90 يوماً فقط عند تفعيل المرحلة الثالثة بعد المراجعة).',
      ];
    case 'ru':
      return [
        'Сессии AI-ассистента и клики передачи диалога чат-бота (chatbot.sinotradelink.com): автоматическое удаление через 30 дней (единственное активное автоудаление).',
        'Нереализованные запросы покупателей: политика хранения 12 месяцев после последней активности (автоудаление пока не внедрено; доступно удаление через /takedown).',
        'Активные коммерческие запросы: пока это коммерчески необходимо.',
        'CRM-записи мерчантов (/app): пока учётная запись активна и законно необходима (доступно самоудаление аккаунта в Профиле).',
        'Записи о согласии: в срок, необходимый для подтверждения согласия и исполнения закона.',
        'Финансовые и договорные записи: в соответствии с применимыми требованиями законодательства.',
        'Важное уточнение: общесайтовый трекинг кликов по ссылкам WhatsApp сейчас НЕ активен (срок 90 дней относится только к будущей Фазе 3 после проверки).',
      ];
    case 'it':
      return [
        'Sessioni dell’assistente AI e clic di passaggio del chatbot (chatbot.sinotradelink.com): eliminazione automatica dopo 30 giorni (unico flusso automatico attivo).',
        'Richieste di acquisto non concluse: conservazione prevista per 12 mesi dall’ultima attività (cancellazione automatica non ancora attiva; disponibile tramite /takedown).',
        'Richieste commerciali attive: per il tempo commercialmente necessario.',
        'Dati CRM dei commercianti (/app): finché l’account è attivo e legittimamente necessario (cancellazione account disponibile in Profilo).',
        'Registri di consenso: per il tempo necessario a dimostrare il consenso e gli obblighi di legge.',
        'Documenti finanziari e contrattuali: secondo i termini di legge applicabili.',
        'Nota operativa: il tracciamento dei clic WhatsApp su tutto il sito NON è attualmente attivo (la conservazione a 90 giorni riguarda solo la futura Fase 3 previa revisione).',
      ];
    default:
      return [
        'Chatbot assistant sessions & handover-click events (chatbot.sinotradelink.com): automatically purged after 30 days (the ONLY automated scheduled deletion currently operational).',
        'Unsuccessful buyer inquiries: retained for 12 months after last activity (automated scheduled purge for inquiry records is NOT yet implemented; subject to self-service /takedown erasure or manual cleanup).',
        'Active commercial inquiries: retained while commercially necessary.',
        'Merchant CRM records (/app): retained while the merchant account remains active and legitimately needed (merchants can permanently self-delete their account in My Profile).',
        'Consent records: retained as necessary to demonstrate consent and meet legal obligations.',
        'Financial & contractual records: retained for applicable statutory periods.',
        'Important notice: website-wide WhatsApp link click tracking is NOT active at this time (any future 90-day unconfirmed click retention applies only once Phase 3 is reviewed and launched).',
      ];
  }
}

export function getTranslatedLegalDoc(
  slug: LegalSlug,
  lang: LocaleCode,
  legal: LegalConfig
): TranslatedLegalDoc {
  const email = legal.LEGAL_EMAIL;
  const takedownEmail = legal.TAKEDOWN_EMAIL;
  const entity = legal.LEGAL_ENTITY_NAME;
  const addr = `${legal.LEGAL_ADDRESS} (${legal.LEGAL_POSTAL})`;
  const wa = '+86 134 8272 5985';

  if (slug === 'privacy') {
    const reviews: Record<LocaleCode, string> = {
      en: 'Pending qualified legal review prior to production activation. Draft Phase 3 website-wide WhatsApp tracking text is excluded because that tracking is not active.',
      es: 'Traducción al español preparada para revisión jurídica y lingüística cualificada; no publicada como política aprobada. La versión inglesa prevalece hasta su aprobación.',
      pt: 'Tradução para o português preparada para revisão jurídica e linguística qualificada; não publicada como política aprovada. O texto em inglês prevalece até revisão formal.',
      fr: 'Traduction française préparée pour révision juridique et linguistique qualifiée ; non publiée en tant que politique approuvée. La version anglaise prévaut jusqu’à validation.',
      de: 'Deutsche Übersetzung zur qualifizierten rechtlichen und sprachlichen Prüfung vorbereitet; nicht als genehmigte Richtlinie veröffentlicht. Bis zur Freigabe gilt die englische Fassung.',
      ar: 'ترجمة عربية مُعدة للمراجعة القانونية واللغوية المختصة ولا تُنشر كسياسة معتمدة نهائياً. يسود النص الإنجليزي حتى اكتمال المراجعة الرسمية.',
      ru: 'Русский перевод подготовлен для квалифицированной юридической и лингвистической проверки и не опубликован как утверждённая политика. До утверждения действует английская версия.',
      it: 'Traduzione in italiano predisposta per revisione legale e linguistica qualificata; non pubblicata come policy approvata. Fino all’approvazione prevale il testo in inglese.',
    };
    const titles: Record<LocaleCode, [string, string, string]> = {
      en: ['Legal & Data Protection', 'Privacy Policy', 'Privacy Policy, actual data collection, retention policy, PIPL disclosures, and erasure rights.'],
      es: ['Privacidad y Protección de Datos', 'Política de Privacidad', 'Política de Privacidad y retención de datos de Sino Trade Link (revisión pendiente).'],
      pt: ['Privacidade e Proteção de Dados', 'Política de Privacidade', 'Política de Privacidade e retenção de dados da Sino Trade Link (em revisão).'],
      fr: ['Protection des Données', 'Politique de confidentialité', 'Politique de confidentialité et de conservation des données de Sino Trade Link.'],
      de: ['Datenschutz & Rechtliches', 'Datenschutzerklärung', 'Datenschutzerklärung und Aufbewahrungsrichtlinie für Sino Trade Link.'],
      ar: ['الخصوصية وحماية البيانات', 'سياسة الخصوصية', 'سياسة الخصوصية والاحتفاظ بالبيانات وحقوق المسح لمنصة Sino Trade Link.'],
      ru: ['Конфиденциальность', 'Политика конфиденциальности', 'Политика конфиденциальности, сроков хранения и прав на удаление данных Sino Trade Link.'],
      it: ['Privacy e Protezione Dati', 'Informativa sulla Privacy', 'Informativa sulla Privacy, conservazione dati e diritti di cancellazione di Sino Trade Link.'],
    };
    const h1 = {
      en: ['1. Data Controller & Platform Scope', '2. Data Actually Collected', '3. Separate WhatsApp Channels', '4. Retention Policy vs. Automated Deletion', '5. Cross-Border Transfers (PIPL) & Erasure Rights'],
      es: ['1. Responsable y Alcance de la Plataforma', '2. Datos Recopilados Realmente', '3. Separación de Canales WhatsApp', '4. Política de Retención vs. Borrado Automático', '5. Transferencias (PIPL) y Derechos de Eliminación'],
      pt: ['1. Controlador e Escopo da Plataforma', '2. Dados Efetivamente Coletados', '3. Canais de WhatsApp Separados', '4. Política de Retenção vs. Exclusão Automática', '5. Transferências (PIPL) e Direitos de Exclusão'],
      fr: ['1. Responsable et Périmètre', '2. Données Effectivement Collectées', '3. Séparation des Canaux WhatsApp', '4. Conservation vs. Purge Automatique', '5. Transferts (PIPL) et Droits d’Effacement'],
      de: ['1. Verantwortlicher und Plattformumfang', '2. Tatsächlich erhobene Daten', '3. Getrennte WhatsApp-Kanäle', '4. Aufbewahrungsfristen vs. Automatisierung', '5. Grenzüberschreitende Übermittlung (PIPL) & Löschung'],
      ar: ['1. جهة التحكم ونطاق المنصة', '2. البيانات التي يتم جمعها فعلياً', '3. فصل قنوات واتساب', '4. سياسة الاحتفاظ مقابل الحذف الآلي', '5. النقل عبر الحدود (PIPL) وحقوق الحذف'],
      ru: ['1. Оператор и область действия', '2. Фактически собираемые данные', '3. Разделение каналов WhatsApp', '4. Сроки хранения и автоудаление', '5. Трансграничная передача (PIPL) и права'],
      it: ['1. Titolare e Ambito della Piattaforma', '2. Dati Effettivamente Raccolti', '3. Canali WhatsApp Separati', '4. Conservazione vs. Cancellazione Automatica', '5. Trasferimenti (PIPL) e Diritti di Cancellazione'],
    }[lang];
    const p1 = {
      en: `${entity}, located at ${addr}, operates Sino Trade Link (sinotradelink.com — international B2B trade facilitation and wholesale market discovery website) and Sino Trade AI (sinotradelink.com/app — separate Chinese merchant workspace and administration portal). Support, privacy, legal, and takedown inquiries: ${email}.`,
      es: `${entity}, con sede en ${addr}, opera Sino Trade Link (sinotradelink.com — sitio público de facilitación comercial B2B y descubrimiento de mercado) y Sino Trade AI (sinotradelink.com/app — portal de administración y espacio comercial separado). Contacto único de soporte, privacidad y asuntos legales: ${email}.`,
      pt: `${entity}, localizada em ${addr}, opera a Sino Trade Link (sinotradelink.com — site B2B de facilitação comercial e descoberta de mercado) e o Sino Trade AI (sinotradelink.com/app — portal administrativo e workspace de comerciantes). Contato oficial de suporte, privacidade e questões legais: ${email}.`,
      fr: `${entity}, située au ${addr}, exploite Sino Trade Link (sinotradelink.com — plateforme publique de facilitation commerciale B2B et de découverte marché) et Sino Trade AI (sinotradelink.com/app — portail d’administration et espace marchand distinct). Contact support, confidentialité et juridique : ${email}.`,
      de: `${entity}, ansässig in ${addr}, betreibt Sino Trade Link (sinotradelink.com — B2B-Handelsvermittlungs- und Marktinformationsplattform) sowie das separate Sino Trade AI Portal (sinotradelink.com/app — Administration und Händler-Workspace). Einheitlicher Support-, Datenschutz- und Rechtskontakt: ${email}.`,
      ar: `تدير شركة ${entity} ومقرها ${addr} موقع Sino Trade Link (sinotradelink.com — منصة تيسير التجارة الدولية B2B واستكشاف الأسواق) وبوابة Sino Trade AI المنفصلة (sinotradelink.com/app — لوحة الإدارة ومنصة التجار). بريد الدعم والخصوصية والشؤون القانونية المعتمد: ${email}.`,
      ru: `${entity}, расположенная по адресу ${addr}, управляет публичным сайтом содействия B2B-торговле и обзора рынка Sino Trade Link (sinotradelink.com) и отдельным порталом администрации и китайских поставщиков Sino Trade AI (sinotradelink.com/app). Единый адрес поддержки, приватности и юридических обращений: ${email}.`,
      it: `${entity}, con sede in ${addr}, gestisce Sino Trade Link (sinotradelink.com — sito pubblico di facilitazione B2B e ricerca di mercato) e la piattaforma separata Sino Trade AI (sinotradelink.com/app — amministrazione e area commercianti). Contatto unico di supporto, privacy e legale: ${email}.`,
    }[lang];
    const p2 = {
      en: `We collect only data voluntarily submitted through secondary inquiry or supplier onboarding forms (/api/inquiry, /api/unlock-contact), public AI assistant sessions and handover-click events via chatbot.sinotradelink.com (with automated PII scrubbing), versioned consent records (user_consents storing hashed IP SHA-256 and truncated User-Agent, never raw IPs), and authenticated /app merchant workspace records. We do NOT operate website-wide WhatsApp click tracking at this time.`,
      es: `Recopilamos únicamente los datos enviados voluntariamente en formularios de consulta o solicitud de proveedores, sesiones del asistente AI y clics de transferencia en chatbot.sinotradelink.com (con depuración automática de datos personales), registros de consentimiento con IP cifrada (SHA-256) y datos del portal /app. El seguimiento global de clics WhatsApp del sitio NO está activo.`,
      pt: `Coletamos apenas dados enviados voluntariamente via formulários secundários ou inscrição de fornecedores, sessões do assistente AI e cliques de transferência em chatbot.sinotradelink.com (com anonimização automática de PII), registros de consentimento (IP com hash SHA-256, nunca IP bruto) e dados da área /app. Não há rastreamento global de cliques WhatsApp ativo no momento.`,
      fr: `Nous collectons uniquement les données soumises volontairement dans les formulaires de demande ou d’inscription, les sessions de l’assistant AI et clics de transfert sur chatbot.sinotradelink.com (avec masquage automatique des données personnelles), les preuves de consentement (IP hachée SHA-256) et les données du portail /app. Aucun suivi global des clics WhatsApp du site n’est actif actuellement.`,
      de: `Wir erfassen nur freiwillige Angaben aus Anfrage- und Anbieterformularen, KI-Assistent-Sitzungen und Handover-Klicks über chatbot.sinotradelink.com (mit automatischer PII-Schwärzung), versionierte Einwilligungen (SHA-256-IP-Hash statt Klartext-IP) sowie /app-Händlerdaten. Website-weites WhatsApp-Klick-Tracking ist derzeit nicht aktiv.`,
      ar: `نجمع فقط البيانات المقدمة طوعاً عبر نماذج الاستفسار أو طلبات الموردين، وجلسات المساعد الذكي ونقرات التحويل عبر chatbot.sinotradelink.com (مع إخفاء تلقائي للبيانات الشخصية)، وسجلات الموافقة (تجزئة SHA-256 لعنوان IP دون حفظ العنوان الصريح)، وبيانات بوابة /app. ولا نُفعّل حالياً تتبع نقرات واتساب على مستوى الموقع.`,
      ru: `Мы собираем только данные, добровольно переданные через формы запросов и заявок поставщиков, сессии AI-ассистента и клики перехода в chatbot.sinotradelink.com (с авторедактированием ПДн), записи согласий (SHA-256 хеш IP без хранения исходного IP) и данные кабинета /app. Общесайтовый трекинг кликов WhatsApp сейчас не активен.`,
      it: `Raccogliamo solo i dati inviati volontariamente nei moduli di richiesta o candidatura fornitori, le sessioni dell’assistente AI e i clic di passaggio su chatbot.sinotradelink.com (con oscuramento automatico dei dati personali), i consensi con IP sottoposto a hash SHA-256 e i dati del portale /app. Il tracciamento dei clic WhatsApp su tutto il sito non è attualmente attivo.`,
    }[lang];
    const p3 = {
      en: `Buyers contact Sino Trade Link directly on our personal WhatsApp channel (${wa}). That personal channel is completely separate from merchant WhatsApp Cloud API accounts configured inside Sino Trade AI (/app). Directory listings are NOT broadcast buyer inquiries automatically; administrators review and qualify inbound inquiries before commercial introductions.`,
      es: `Los compradores contactan directamente mediante nuestra línea personal de WhatsApp (${wa}), completamente separada de la WhatsApp Cloud API utilizada por los comerciantes dentro de Sino Trade AI (/app). Los administradores revisan las consultas antes de facilitar contactos.`,
      pt: `Compradores contatam a Sino Trade Link pelo canal pessoal de WhatsApp (${wa}), totalmente separado da WhatsApp Cloud API dos comerciantes no Sino Trade AI (/app). Administradores analisam as solicitações antes de qualquer encaminhamento comercial.`,
      fr: `Les acheteurs contactent Sino Trade Link via notre WhatsApp personnel (${wa}), entièrement distinct de la WhatsApp Cloud API utilisée par les marchands dans Sino Trade AI (/app). Les administrateurs qualifient les demandes avant toute mise en relation.`,
      de: `Käufer kontaktieren Sino Trade Link über unseren persönlichen WhatsApp-Kanal (${wa}), der strikt von der Händler-WhatsApp-Cloud-API in Sino Trade AI (/app) getrennt ist. Anfragen werden zunächst von Administratoren geprüft.`,
      ar: `يتواصل المشترون مع Sino Trade Link عبر رقم واتساب الشخصي (${wa})، وهو قناة منفصلة تماماً عن واجهة WhatsApp Cloud API الخاصة بالتجار داخل /app. ويراجع المشرفون الاستفسارات الواردة قبل التنسيق التجاري.`,
      ru: `Покупатели связываются с Sino Trade Link через личный канал WhatsApp (${wa}), полностью отделённый от коммерческого WhatsApp Cloud API мерчантов в Sino Trade AI (/app). Администраторы проверяют входящие запросы перед деловым содействием.`,
      it: `Gli acquirenti contattano Sino Trade Link tramite il canale WhatsApp personale (${wa}), completamente separato da WhatsApp Cloud API dei commercianti in Sino Trade AI (/app). Gli amministratori verificano le richieste prima delle presentazioni commerciali.`,
    }[lang];
    const p5 = {
      en: `Under PRC PIPL, inquiry and contact data are processed cross-border across Cloudflare global infrastructure, Resend, Telegram notifications, and Meta WhatsApp channels with explicit affirmative consent prior to submission. Buyers can immediately erase public inquiry PII via /takedown (DELETE /api/privacy/erase) or email ${email}; registered merchants can self-delete accounts in /app My Profile (DELETE /api/auth/me).`,
      es: `Conforme a la ley PIPL de la RPC, los datos de consulta se procesan de forma transfronteriza mediante Cloudflare, Resend, notificaciones de Telegram y canales de WhatsApp con consentimiento previo explícito. Puede solicitar eliminación inmediata en /takedown o escribiendo a ${email}.`,
      pt: `Nos termos da PIPL (RPC), os dados são processados internacionalmente via Cloudflare, Resend, Telegram e canais WhatsApp mediante consentimento prévio explícito. Solicitações de exclusão estão disponíveis em /takedown ou pelo e-mail ${email}.`,
      fr: `Conformément à la loi chinoise PIPL, les demandes sont traitées au niveau transfrontalier via Cloudflare, Resend, Telegram et WhatsApp avec consentement explicite préalable. L’effacement est possible via /takedown ou à ${email}.`,
      de: `Gemäß dem chinesischen PIPL erfolgt die grenzüberschreitende Verarbeitung über Cloudflare, Resend, Telegram und WhatsApp nach ausdrücklicher Einwilligung. Sie können Daten jederzeit über /takedown oder per E-Mail an ${email} löschen lassen.`,
      ar: `وفق قانون حماية المعلومات الشخصية الصيني (PIPL)، تُعالج البيانات عبر الحدود عبر Cloudflare وResend وإشعارات Telegram وقنوات واتساب بموافقة صريحة مسبقة. يمكن حذف بيانات الاستفسار فوراً عبر /takedown أو بمراسلة ${email}.`,
      ru: `Согласно закону КНР о защите ПДн (PIPL), трансграничная обработка осуществляется через Cloudflare, Resend, Telegram и каналы WhatsApp только при явном согласии. Вы можете удалить данные через /takedown или написав на ${email}.`,
      it: `Ai sensi della normativa PIPL (RPC), i dati sono trattati a livello transfrontaliero tramite Cloudflare, Resend, Telegram e WhatsApp previo consenso esplicito. È possibile richiedere la cancellazione su /takedown o scrivendo a ${email}.`,
    }[lang];

    return {
      badge: titles[lang][0],
      title: titles[lang][1],
      seoDescription: titles[lang][2],
      reviewNotice: reviews[lang],
      sections: [
        { heading: h1[0], paragraphs: [p1] },
        { heading: h1[1], paragraphs: [p2] },
        { heading: h1[2], paragraphs: [p3] },
        { heading: h1[3], bullets: retentionBullets(lang) },
        { heading: h1[4], paragraphs: [p5] },
      ],
    };
  }

  if (slug === 'terms') {
    const notice = {
      en: 'Pending qualified legal review prior to production activation. Preserves existing 12-month fee liability cap and statutory rights.',
      es: 'Traducción al español sujeta a revisión legal y lingüística; no publicada como texto contractual aprobado. La versión inglesa prevalece.',
      pt: 'Tradução para o português sujeita a revisão jurídica e linguística; não publicada como versão aprovada. O inglês prevalece.',
      fr: 'Traduction française soumise à révision juridique et linguistique ; le texte anglais fait foi jusqu’à validation.',
      de: 'Deutsche Übersetzung vorbehaltlich rechtlicher und sprachlicher Prüfung; maßgeblich bleibt die englische Fassung.',
      ar: 'ترجمة عربية قيد المراجعة القانونية واللغوية المختصة؛ يسود النص الإنجليزي حتى اعتماد الترجمة رسمياً.',
      ru: 'Русский перевод ожидает юридической и лингвистической проверки; до утверждения преобладает английская версия.',
      it: 'Traduzione italiana soggetta a revisione legale e linguistica; fino all’approvazione prevale il testo in inglese.',
    }[lang];
    const titles: Record<LocaleCode, [string, string, string]> = {
      en: ['Legal Terms', 'Terms of Service', 'Terms of Service, AS-IS non-partnership directory disclaimer, PIPL compliance, and 12-month fee liability cap.'],
      es: ['Términos Legales', 'Términos de Servicio', 'Términos de Servicio, exención AS-IS del directorio y límite de responsabilidad de 12 meses.'],
      pt: ['Termos Legais', 'Termos de Serviço', 'Termos de Serviço, isenção AS-IS do diretório e limite de responsabilidade de 12 meses.'],
      fr: ['Mentions Légales', 'Conditions d’utilisation', 'Conditions d’utilisation, clause AS-IS de l’annuaire et plafond de responsabilité de 12 mois.'],
      de: ['Rechtliche Hinweise', 'Nutzungsbedingungen', 'Nutzungsbedingungen, AS-IS-Verzeichnishinweis und 12-Monats-Haftungsobergrenze.'],
      ar: ['الشروط القانونية', 'شروط الخدمة', 'شروط الخدمة وإخلاء المسؤولية وحدّ المسؤولية البالغ 12 شهراً.'],
      ru: ['Условия', 'Условия использования', 'Условия использования, отказ от ответственности AS-IS и лимит ответственности за 12 месяцев.'],
      it: ['Termini Legali', 'Termini di Servizio', 'Termini di Servizio, clausola AS-IS della directory e limite di responsabilità a 12 mesi.'],
    };
    const h = {
      en: ['1. Trade Facilitation Role & Platform Separation', '2. "AS-IS" Directory Limitations & Non-Verification', '3. Sourcing Assistance, Optional Yiwu Field Services & Compliance', '4. Limitation of Liability (12-Month Fee Cap)'],
      es: ['1. Rol de Facilitación Comercial', '2. Limitaciones del Directorio «AS-IS»', '3. Asistencia de Abastecimiento y Cumplimiento PIPL', '4. Limitación de Responsabilidad (Tope de 12 Meses)'],
      pt: ['1. Papel de Facilitação Comercial', '2. Limitações do Diretório «AS-IS»', '3. Assistência de Sourcing e Conformidade PIPL', '4. Limitação de Responsabilidade (Teto de 12 Meses)'],
      fr: ['1. Rôle de Facilitation Commerciale', '2. Limites de l’Annuaire « AS-IS »', '3. Assistance à Yiwu et Conformité PIPL', '4. Limitation de Responsabilité (Plafond 12 Mois)'],
      de: ['1. Rolle der Handelsvermittlung', '2. «AS-IS»-Verzeichnisbeschränkungen', '3. Yiwu-Unterstützung & PIPL-Konformität', '4. Haftungsbeschränkung (12-Monats-Obergrenze)'],
      ar: ['1. دور تيسير التجارة وفصل المنصات', '2. قيود الدليل (كما هو AS-IS) وعدم التوثيق', '3. المساعدة الميدانية في إيوو والالتزامات', '4. تحديد المسؤولية (سقف رسوم 12 شهراً)'],
      ru: ['1. Роль содействия торговле и разделение платформ', '2. Ограничения каталога «AS-IS»', '3. Содействие в Иу и соблюдение PIPL', '4. Ограничение ответственности (лимит за 12 месяцев)'],
      it: ['1. Ruolo di Facilitazione Commerciale', '2. Limitazioni della Directory «AS-IS»', '3. Assistenza a Yiwu e Conformità PIPL', '4. Limitazione di Responsabilità (Limite 12 Mesi)'],
    }[lang];
    const p1 = {
      en: `These Terms govern your access to Sino Trade Link (sinotradelink.com) and the separate Sino Trade AI merchant workspace (sinotradelink.com/app), operated by ${entity}, ${addr}, email: ${email}. Sino Trade Link connects international buyers with Chinese businesses through B2B trade facilitation, market discovery, and sourcing assistance. We are not a commercial broker, payment escrow agent, or guarantor of third-party suppliers or buyers.`,
      es: `Estos Términos rigen el acceso a Sino Trade Link (sinotradelink.com) y al portal separado Sino Trade AI (sinotradelink.com/app), operados por ${entity}, ${addr}, correo: ${email}. Facilitamos descubrimiento de mercado y contacto comercial B2B, sin actuar como agente fiduciario, garante ni procesador de custodia.`,
      pt: `Estes Termos regem o acesso à Sino Trade Link (sinotradelink.com) e ao portal Sino Trade AI (/app), operados por ${entity}, ${addr}, e-mail: ${email}. Atuamos na facilitação B2B e descoberta de mercado, não como corretora, custodiante ou garantidora de terceiros.`,
      fr: `Ces Conditions régissent l’accès à Sino Trade Link (sinotradelink.com) et au portail distinct Sino Trade AI (/app), exploités par ${entity}, ${addr}, e-mail : ${email}. Nous facilitons la prospection B2B et l’information marché sans agir comme courtier, séquestre ou garant.`,
      de: `Diese Bedingungen regeln den Zugang zu Sino Trade Link (sinotradelink.com) und dem separaten Händlerportal Sino Trade AI (/app), betrieben von ${entity}, ${addr}, E-Mail: ${email}. Wir bieten B2B-Handelsvermittlung und Marktorientierung, jedoch keine Treuhand- oder Lieferantengarantien.`,
      ar: `تحكم هذه الشروط استخدام منصة Sino Trade Link وبوابة التجار المنفصلة Sino Trade AI (/app) اللتين تديرهما شركة ${entity} ومقرها ${addr} وبريدها ${email}. نقدم تيسير التجارة الدولية واستكشاف الأسواق دون أن نكون وسيط ضمان مالي أو كفيلاً لأي طرف ثالث.`,
      ru: `Настоящие Условия регулируют использование Sino Trade Link и отдельного кабинета Sino Trade AI (/app), управляемых ${entity}, ${addr}, email: ${email}. Мы содействуем B2B-поиску поставщиков и не являемся платёжным агентом, эскроу-сервисом или гарантом сделок.`,
      it: `I presenti Termini regolano l’accesso a Sino Trade Link e al portale separato Sino Trade AI (/app), gestiti da ${entity}, ${addr}, email: ${email}. Offriamo facilitazione B2B e ricerca di mercato e non siamo intermediari fiduciari, servizi di deposito a garanzia o garanti di terzi.`,
    }[lang];
    const p2 = {
      en: `ALL SUPPLIER DIRECTORY LISTINGS, BOOTH COORDINATES, CATALOG ATTRIBUTES (INCLUDING MANUFACTURER-TAGGED CLASSIFICATIONS), CUSTOMS/CORRIDOR SUMMARIES, AND CONTACT REFERENCES ARE PROVIDED STRICTLY ON AN "AS-IS" AND "AS-AVAILABLE" BASIS FOR MARKET DISCOVERY AND REFERENCE. Inclusion in the directory does NOT imply a commercial partnership, endorsement, independent verification of factory ownership, or guaranteed pricing, MOQ, compliance, or supplier performance. You are solely responsible for independent commercial due diligence before transacting.`,
      es: `TODOS LOS REGISTROS DEL DIRECTORIO, COORDENADAS DE PUESTOS, ETIQUETAS (INCLUIDA «MANUFACTURER-TAGGED») Y RESÚMENES COMERCIALES SE OFRECEN ESTRICTAMENTE «TAL CUAL» («AS-IS»). La inclusión no implica asociación comercial, respaldo, verificación independiente ni precios garantizados.`,
      pt: `TODOS OS REGISTROS DO DIRETÓRIO, NÚMEROS DE ESTANDE E CLASSIFICAÇÕES (INCLUINDO «MANUFACTURER-TAGGED») SÃO FORNECIDOS ESTRITAMENTE NO ESTADO («AS-IS»). A inclusão não implica parceria comercial, endosso, verificação independente nem preços ou desempenho garantidos.`,
      fr: `TOUTES LES FICHES ANNUAIRE, COORDONNÉES DE STANDS ET CLASSIFICATIONS (Y COMPRIS « MANUFACTURER-TAGGED ») SONT FOURNIES « EN L’ÉTAT » (« AS-IS »). L’inscription n’implique ni partenariat commercial, ni validation d’usine indépendante, ni garantie de prix ou de conformité.`,
      de: `ALLE VERZEICHNISEINTRÄGE, STANDNUMMERN UND MERKMALE (EINSCHLIESSLICH «MANUFACTURER-TAGGED») WERDEN AUSSCHLIESSLICH «WIE BESEHEN» («AS-IS») ZUR MARKTORIENTIERUNG BEREITGESTELLT. Eine Aufnahme begründet weder eine Partnerschaft noch eine unabhängige Fabrikprüfung oder Preisgarantie.`,
      ar: `تُقدَّم جميع بيانات الدليل وأرقام المحال والتصنيفات (بما فيها تصنيف Manufacturer-Tagged) «كما هي» (AS-IS) لأغراض الاستكشاف والمرجع التجاري فقط، ولا يعني الإدراج وجود شراكة تجارية أو توثيق مستقل لملكية المصنع أو ضماناً للأسعار أو الأداء.`,
      ru: `ВСЕ ЗАПИСИ КАТАЛОГА, НОМЕРА ПАВИЛЬОНОВ И МЕТКИ (ВКЛЮЧАЯ «MANUFACTURER-TAGGED») ПРЕДОСТАВЛЯЮТСЯ СТРОГО «КАК ЕСТЬ» («AS-IS») В СПРАВОЧНЫХ ЦЕЛЯХ. Включение в каталог не означает партнёрства, подтверждения статуса фабрики или гарантий цены и качества.`,
      it: `TUTTE LE SCHEDE DELLA DIRECTORY, I NUMERI DI STAND E LE CLASSIFICAZIONI (INCLUSA «MANUFACTURER-TAGGED») SONO FORNITI «COSÌ COME SONO» («AS-IS»). L’inclusione non implica partnership commerciale, verifica indipendente di fabbrica o garanzia di prezzo o fornitura.`,
    }[lang];
    const p3 = {
      en: `Buyers contact Sino Trade Link primarily via personal WhatsApp (${wa}) or secondary forms. Optional Yiwu ground-team market research, supplier visits, and inspection assistance are available solely subject to availability, buyer commercial qualification, and separate agreed arrangements. Users must comply with applicable export/import laws, anti-spam rules, and PIPL cross-border disclosures without impairing mandatory consumer or privacy rights.`,
      es: `La asistencia presencial en Yiwu (investigación, visitas o inspección) está sujeta a disponibilidad, calificación comercial y acuerdos específicos. Los usuarios deben cumplir las leyes de exportación, anti-spam y transferencias PIPL sin menoscabo de los derechos legales imperativos.`,
      pt: `O apoio presencial em Yiwu (pesquisa, visitas ou inspeções) depende de disponibilidade, qualificação comercial e acordo prévio. Os usuários devem observar leis aplicáveis, normas anti-spam e disposições da PIPL sem prejuízo de direitos legais obrigatórios.`,
      fr: `L’assistance sur le terrain à Yiwu (visites, études, inspections) est soumise à disponibilité, qualification commerciale et accord dédié. Les utilisateurs doivent respecter les lois applicables, règles anti-spam et la PIPL sans préjudice des droits impératifs.`,
      de: `Vor-Ort-Unterstützung in Yiwu (Besuche, Recherchen, Inspektionen) erfolgt nur vorbehaltlich Verfügbarkeit, Qualifizierung und gesonderter Vereinbarung unter Wahrung zwingender gesetzlicher Verbraucherrechte.`,
      ar: `تخضع خدمات فريق إيوو الميدانية (أبحاث السوق أو زيارات الموردين أو الفحص) للتوفر وتأهيل الطلب التجاري والاتفاقات المحددة مسبقاً، مع الالتزام بالقوانين المرعية وعدم المساس بالحقوق القانونية الإلزامية للمستخدمين.`,
      ru: `Полевая помощь команды в Иу (исследование рынка, визиты к поставщикам, инспекция) предоставляется только при наличии ресурсов, квалификации запроса и по отдельному соглашению с сохранением обязательных законных прав.`,
      it: `L’assistenza sul campo a Yiwu (visite, ricerche di mercato, ispezioni) è soggetta a disponibilità, qualificazione commerciale e accordi specifici, fatti salvi i diritti inderogabili di legge.`,
    }[lang];
    const p4 = {
      en: `TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL ${entity.toUpperCase()} BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, OR DATA. OUR TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATING TO THE SERVICES SHALL NOT EXCEED THE TOTAL FEES ACTUALLY PAID BY YOU TO US IN THE TWELVE (12) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO THE CLAIM (OR RMB 100 IF NO FEES WERE PAID DURING THAT PERIOD). NOTHING HEREIN EXCLUDES LIABILITY OR MANDATORY CONSUMER RIGHTS THAT CANNOT BE LIMITED UNDER APPLICABLE LAW.`,
      es: `EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY APLICABLE, LA RESPONSABILIDAD TOTAL AGREGADA DE ${entity.toUpperCase()} NO EXCEDERÁ LAS TARIFAS EFECTIVAMENTE PAGADAS EN LOS DOCE (12) MESES ANTERIORES AL EVENTO (O RMB 100 SI NO HUBO PAGOS), SIN EXCLUIR DERECHOS IRRENUNCIABLES POR LEY.`,
      pt: `NA MÁXIMA EXTENSÃO PERMITIDA PELA LEI APLICÁVEL, A RESPONSABILIDADE TOTAL DA ${entity.toUpperCase()} FICA LIMITADA ÀS TAXAS EFETIVAMENTE PAGAS NOS DOZE (12) MESES ANTERIORES AO EVENTO (OU RMB 100 SE NENHUM VALOR FOI PAGO), PRESERVADOS OS DIREITOS LEGAIS OBRIGATÓRIOS.`,
      fr: `DANS LA LIMITE AUTORISÉE PAR LA LOI APPLICABLE, LA RESPONSABILITÉ GLOBALE DE ${entity.toUpperCase()} N’EXCÉDERA PAS LES FRAIS EFFECTIVEMENT PAYÉS AU COURS DES DOUZE (12) MOIS PRÉCÉDENTS (OU 100 RMB EN L’ABSENCE DE PAIEMENT), SANS LIMITER LES DROITS LÉGAUX IMPÉRATIFS.`,
      de: `SOWEIT GESETZLICH ZULÄSSIG, IST DIE GESAMTHAFTUNG VON ${entity.toUpperCase()} AUF DIE IN DEN VORANGESTELLTEN ZWÖLF (12) MONATEN TATSÄCHLICH GEZAHLTEN GEBÜHREN BEGRENZT (ODER RMB 100 BEI KOSTENFREIER NUTZUNG); ZWINGENDE GESETZLICHE RECHTE BLEIBEN UNBERÜHRT.`,
      ar: `في أقصى حدود يسمح بها القانون، لا تتجاوز المسؤولية الإجمالية لـ ${entity} إجمالي الرسوم المدفوعة فعلياً خلال الاثني عشر (12) شهراً السابقة للواقعة (أو 100 يوان صيني إن لم تُدفع رسوم)، دون الإخلال بالحقوق الإلزامية بموجب القانون.`,
      ru: `В МАКСИМАЛЬНО ДОПУСТИМОЙ ЗАКОНОМ СТЕПЕНИ СОВОКУПНАЯ ОТВЕТСТВЕННОСТЬ ${entity} ОГРАНИЧЕНА ФАКТИЧЕСКИ УПЛАЧЕННЫМИ СБОРАМИ ЗА ПРЕДШЕСТВУЮЩИЕ ДВЕНАДЦАТЬ (12) МЕСЯЦЕВ (ИЛИ 100 ЮАНЕЙ ПРИ ОТСУТСТВИИ ОПЛАТЫ) БЕЗ ОГРАНИЧЕНИЯ ОБЯЗАТЕЛЬНЫХ ЗАКОННЫХ ПРАВ.`,
      it: `NELLA MISURA MASSIMA CONSENTITA DALLA LEGGE, LA RESPONSABILITÀ COMPLESSIVA DI ${entity.toUpperCase()} NON SUPERERÀ GLI IMPORTI EFFETTIVAMENTE VERSATI NEI DODICI (12) MESI PRECEDENTI ALL’EVENTO (O RMB 100 IN ASSENZA DI PAGAMENTI), FATTI SALVI I DIRITTI INDEROGABILI DI LEGGE.`,
    }[lang];

    return {
      badge: titles[lang][0],
      title: titles[lang][1],
      seoDescription: titles[lang][2],
      reviewNotice: notice,
      sections: [
        { heading: h[0], paragraphs: [p1] },
        { heading: h[1], paragraphs: [p2] },
        { heading: h[2], paragraphs: [p3] },
        { heading: h[3], paragraphs: [p4] },
      ],
    };
  }

  if (slug === 'refund') {
    const notice = {
      en: 'Pending qualified legal review. Preserves previously published refund eligibility commitments including verified dead-contact coin refunds alongside manual activation & uncharged upcoming SMS disclosures.',
      es: 'Traducción al español sujeta a revisión legal y lingüística; conserva los términos vigentes de reembolso mientras se evalúa legalmente.',
      pt: 'Tradução para o português sujeita a revisão jurídica e linguística; preserva integralmente os compromissos publicados.',
      fr: 'Traduction française en attente de révision juridique ; conserve intégralement les conditions de remboursement publiées.',
      de: 'Deutsche Übersetzung vorbehaltlich rechtlicher Prüfung; bestehende Erstattungszusagen bleiben unverändert erhalten.',
      ar: 'ترجمة عربية قيد المراجعة القانونية؛ تحافظ على شروط الاسترداد والرصيد المنشورة كما هي حتى اعتماد المراجعة.',
      ru: 'Русский перевод ожидает юридической проверки; сохраняет опубликованные условия возврата до завершения проверки.',
      it: 'Traduzione italiana in attesa di revisione legale; preserva integralmente i termini di rimborso pubblicati.',
    }[lang];
    const titles: Record<LocaleCode, [string, string, string]> = {
      en: ['Billing & Credits', 'Refund Policy & Merchant Credits', 'Refund Policy, Sino Trade AI 30-day cycles, upcoming SMS status, Sino Coins, and refund eligibility.'],
      es: ['Facturación y Créditos', 'Política de Reembolsos y Créditos', 'Política de Reembolsos y Sino Coins de Sino Trade Link / Sino Trade AI.'],
      pt: ['Cobrança e Créditos', 'Política de Reembolso e Créditos', 'Política de Reembolso, ciclos de 30 dias e Sino Coins.'],
      fr: ['Facturation et Crédits', 'Politique de remboursement et crédits', 'Politique de remboursement, cycles de 30 jours et crédits Sino Coins.'],
      de: ['Abrechnung & Guthaben', 'Erstattungs- und Guthabenrichtlinie', 'Erstattungsrichtlinie für Sino Trade AI Mitgliedschaften und Sino Coins.'],
      ar: ['الفوترة والرصيد', 'سياسة الاسترداد والرصيد', 'سياسة الاسترداد ودورات الاشتراك ورصيد Sino Coins.'],
      ru: ['Оплата и кредиты', 'Политика возврата и кредитов', 'Политика возврата, 30-дневные циклы и кредиты Sino Coins.'],
      it: ['Fatturazione e Crediti', 'Politica di Rimborso e Crediti', 'Politica di Rimborso, cicli mensili e Sino Coins.'],
    };
    const h = {
      en: ['1. Free Public Discovery vs. Paid Services', '2. Subscription Cycles, Allowances & Upcoming SMS', '3. Sino Coins Credits', '4. Refund Eligibility & Dead-Contact Credit Audits'],
      es: ['1. Descubrimiento Público Gratuito vs. Servicios de Pago', '2. Ciclos de 30 Días y SMS Próximos', '3. Créditos Sino Coins', '4. Elegibilidad de Reembolso y Revisión por Contacto Inactivo'],
      pt: ['1. Descoberta Pública Gratuita vs. Serviços Pagos', '2. Ciclos de 30 Dias e SMS Futuro', '3. Créditos Sino Coins', '4. Elegibilidade para Reembolso e Auditoria de Contato Inválido'],
      fr: ['1. Annuaire Gratuit vs. Services Payants', '2. Cycles de 30 Jours et SMS à Venir', '3. Crédits Sino Coins', '4. Éligibilité au Remboursement et Contacts Inactifs'],
      de: ['1. Kostenloses Verzeichnis vs. Kostenpflichtige Dienste', '2. 30-Tage-Zyklen und Geplante SMS-Pakete', '3. Sino Coins Guthaben', '4. Erstattungsansprüche & Prüfung toter Kontakte'],
      ar: ['1. الاستكشاف العام المجاني مقابل الخدمات المدفوعة', '2. دورات الاشتراك 30 يوماً وحالة الرسائل النصية', '3. رصيد Sino Coins', '4. استحقاق الاسترداد ومراجعة جهات الاتصال المتعطلة'],
      ru: ['1. Бесплатный каталог и платные услуги', '2. 30-дневные циклы и будущие SMS-пакеты', '3. Кредиты Sino Coins', '4. Условия возврата и аудит нерабочих контактов'],
      it: ['1. Ricerca Pubblica Gratuita vs. Servizi a Pagamento', '2. Cicli di 30 Giorni e SMS Futuri', '3. Crediti Sino Coins', '4. Idoneità al Rimborso e Verifica Contatti Non Attivi'],
    }[lang];
    const p1 = {
      en: `Browsing the public Sino Trade Link supplier directory, exploring 100 country trade corridors, contacting our personal WhatsApp desk (${wa}), and submitting secondary inquiries are free of charge. Paid services apply only to: (a) registered Chinese merchant memberships inside Sino Trade AI (/app: Basic ¥188/month, Advance ¥666/month, Ultra Pro ¥2,688/month) and Sino Coins packs activated manually via administrator confirmation (online self-checkout is not integrated); or (b) separately agreed Yiwu inspection or sourcing engagements.`,
      es: `Explorar el directorio público, los 100 corredores comerciales, contactar por WhatsApp (${wa}) y enviar consultas es gratuito. Los servicios pagos aplican solo a membresías de comerciantes en /app (Basic ¥188, Advance ¥666, Ultra Pro ¥2.688 activadas manualmente por administradores) o servicios en Yiwu acordados por separado.`,
      pt: `Navegar pelo diretório público e contatar via WhatsApp (${wa}) são gratuitos. Serviços pagos aplicam-se apenas a planos de comerciantes em /app (Basic ¥188, Advance ¥666, Ultra Pro ¥2.688 com ativação manual por administrador) ou acordos separados em Yiwu.`,
      fr: `La consultation de l’annuaire public et le contact WhatsApp (${wa}) sont gratuits. Les services payants concernent uniquement les abonnements marchands /app (Basic ¥188, Advance ¥666, Ultra Pro ¥2 688 activés manuellement par l’administration) ou les prestations à Yiwu convenues séparément.`,
      de: `Das Durchsuchen des öffentlichen Verzeichnisses und der WhatsApp-Kontakt (${wa}) sind kostenlos. Kostenpflichtige Dienste betreffen nur /app-Händlermitgliedschaften (Basic ¥188, Advance ¥666, Ultra Pro ¥2.688 nach manueller Freischaltung) oder gesondert vereinbarte Yiwu-Leistungen.`,
      ar: `تصفح الدليل العام والتواصل عبر واتساب (${wa}) وتقديم الاستفسارات الثانوية مجاني بالكامل. تنطبق الرسوم فقط على باقات التجار في /app (Basic ¥188، Advance ¥666، Ultra Pro ¥2,688 بتفعيل إداري يدوي لعدم توفر الدفع الإلكتروني الآلي) أو اتفاقات الفحص المستقلة في إيوو.`,
      ru: `Просмотр публичного каталога и обращение в WhatsApp (${wa}) бесплатны. Платные тарифы относятся только к подпискам мерчантов в /app (Basic ¥188, Advance ¥666, Ultra Pro ¥2 688 с ручной активацией администратором) или отдельным услугам в Иу по договору.`,
      it: `La consultazione della directory pubblica e il contatto WhatsApp (${wa}) sono gratuiti. I servizi a pagamento riguardano esclusivamente i piani commercianti in /app (Basic ¥188, Advance ¥666, Ultra Pro ¥2.688 attivati manualmente) o incarichi a Yiwu concordati separatamente.`,
    }[lang];
    const p2 = {
      en: `Each paid /app subscription period lasts 30 calendar days from verified activation. Monthly included lead allowances (Basic 100, Advance 450, Ultra Pro 1,200) apply solely within the active 30-day period and unused monthly allowances expire and do not roll over at period end. Planned international SMS packs (50 / 250 / 800) remain upcoming and uncharged while bulk SMS sending is unavailable. New merchant 3-day free trials include 10 Sino Coins and expire automatically after 3 days.`,
      es: `Cada ciclo dura 30 días calendario sin acumulación de saldos mensuales no utilizados (Basic 100, Advance 450, Ultra Pro 1.200). Los paquetes de SMS internacionales (50/250/800) siguen en desarrollo y no se cobran mientras el envío esté inactivo. La prueba gratuita de 3 días incluye 10 Sino Coins.`,
      pt: `Cada ciclo dura 30 dias corridos e créditos mensais não utilizados não acumulam (Basic 100, Advance 450, Ultra Pro 1.200). Pacotes internacionais de SMS (50/250/800) continuam futuros e sem cobrança. O teste de 3 dias inclui 10 Sino Coins.`,
      fr: `Chaque cycle dure 30 jours calendaires et les quotas mensuels non utilisés ne sont pas reportés (Basic 100, Advance 450, Ultra Pro 1 200). Les packs SMS internationaux (50/250/800) restent à venir et ne sont pas facturés. L’essai gratuit de 3 jours inclut 10 Sino Coins.`,
      de: `Jeder bezahlte Zyklus läuft 30 Kalendertage ohne Übertrag ungenutzter Monatskontingente (Basic 100, Advance 450, Ultra Pro 1.200). Geplante SMS-Pakete (50/250/800) sind noch nicht verfügbar und werden nicht berechnet.`,
      ar: `تمتد كل دورة اشتراك مدفوعة في /app لمدة 30 يوماً تقويمياً ولا تترحّل الحصص غير المستخدمة (100 / 450 / 1,200). باقات الرسائل النصية الدولية (50 / 250 / 800) لا تزال مستقبلية وغير مدفوعة حالياً.`,
      ru: `Каждый платный цикл длится 30 календарных дней, а неиспользованные месячные лимиты не переносятся (100 / 450 / 1 200). Международные SMS-пакеты (50 / 250 / 800) планируются на будущее и пока не тарифицируются.`,
      it: `Ogni periodo dura 30 giorni di calendario senza riporto delle quote mensili inutilizzate (100 / 450 / 1.200). I pacchetti SMS internazionali (50 / 250 / 800) sono futuri e non addebitati.`,
    }[lang];
    const p3 = {
      en: `Purchased Sino Coins remain in your tenant wallet while your account is active and are consumed (1 coin each) when acquiring additional leads beyond monthly plan allowances. Acquired leads represent unconfirmed commercial prospects—not confirmed orders. Sino Coins have no cash value, are non-transferable between accounts, and unused promotional/trial credits expire upon trial termination or account deletion.`,
      es: `Los Sino Coins comprados permanecen en la billetera mientras la cuenta esté activa (1 moneda por lead adicional). Los leads adquiridos son prospectos comerciales no confirmados. No tienen valor en efectivo ni son transferibles.`,
      pt: `Sino Coins comprados permanecem na carteira enquanto a conta estiver ativa (1 moeda por lead extra). Leads adquiridos são prospectos não confirmados, sem valor em dinheiro e intransferíveis.`,
      fr: `Les Sino Coins achetés restent dans le portefeuille tant que le compte est actif (1 crédit par contact supplémentaire). Les contacts débloqués sont des prospects non confirmés, sans valeur monétaire et non transférables.`,
      de: `Gekaufte Sino Coins bleiben bei aktivem Konto im Wallet (1 Coin pro zusätzlichem Lead). Freigeschaltete Leads sind unbestätigte Interessenten ohne Barauszahlungswert.`,
      ar: `تبقى عملات Sino Coins المشتراة في محفظة الحساب طوال نشاطه وتُخصم (عملة لكل عميل محتمل إضافي). العملاء المحتملون ليسوا طلبات شراء مؤكدة ولا يمكن تحويل الرصيد أو استبداله نقداً.`,
      ru: `Купленные Sino Coins хранятся в кошельке активного аккаунта (1 монета за дополнительный лид). Полученные контакты являются неподтверждёнными проспектами и не имеют денежного эквивалента.`,
      it: `I Sino Coins acquistati restano nel portafoglio finché l’account è attivo (1 credito per lead extra). I contatti acquisiti rappresentano potenziali contatti commerciali non confermati.`,
    }[lang];
    const p4 = {
      en: `Because digital lead unlocks, company research, and workspace allowances are provisioned immediately upon activation or consumption, completed purchases are non-refundable except for: (a) verified duplicate payments or unauthorized billing errors, (b) confirmed technical non-delivery of an activated plan or coin pack, or (c) verified dead-contact coin refunds credited back to the tenant wallet. To request a billing review, email ${email} or write to ${entity}, ${addr}.`,
      es: `Las compras completadas no son reembolsables salvo por: (a) pagos duplicados o errores de cobro no autorizados verificados, (b) falta de entrega técnica confirmada de un plan o paquete de monedas activado, o (c) reembolsos verificados de monedas por contacto inactivo acreditados a la billetera del inquilino. Solicitudes: ${email}.`,
      pt: `Compras concluídas não são reembolsáveis, exceto por: (a) pagamentos duplicados ou erros de cobrança não autorizados verificados, (b) falha técnica confirmada na entrega de plano ou pacote ativado, ou (c) reembolsos verificados em moedas para contatos inativos creditados à carteira do locatário. Contato: ${email}.`,
      fr: `Les achats finalisés ne sont pas remboursables, sauf en cas de : (a) paiement en double ou erreur de facturation non autorisée vérifiée, (b) non-livraison technique confirmée d’un forfait ou pack activé, ou (c) remboursement en crédits vérifié pour contact inactif recrédité sur le portefeuille. Contact : ${email}.`,
      de: `Abgeschlossene Käufe sind nicht erstattungsfähig, außer bei: (a) nachgewiesenen Doppelzahlungen oder unbefugten Abrechnungsfehlern, (b) bestätigter technischer Nichtlieferung eines aktivierten Pakets oder (c) nachgewiesenen Guthaben-Rückbuchungen für tote Kontakte in das Tenant-Wallet. Kontakt: ${email}.`,
      ar: `المشتريات المكتملة غير قابلة للاسترداد باستثناء: (أ) المدفوعات المكررة أو أخطاء الفوترة غير المصرح بها، (ب) عدم التسليم التقني المؤكد لباقة أو حزمة مفعّلة، أو (ج) استرداد العملات للاتصالات المتعطلة المتحقّق منها وإعادتها إلى محفظة الحساب. المراسلة: ${email}.`,
      ru: `Завершённые покупки не возвращаются, кроме случаев: (a) подтверждённого двойного платежа или несанкционированного списания, (b) подтверждённой технической недоставки активированного пакета, или (c) подтверждённого возврата монет за нерабочий контакт на баланс кошелька тенанта. Контакт: ${email}.`,
      it: `Gli acquisti completati non sono rimborsabili salvo: (a) doppi addebiti verificati o errori di fatturazione non autorizzati, (b) mancata erogazione tecnica confermata di un piano o pacchetto attivato, o (c) rimborsi verificati in crediti per contatti non attivi riaccreditati sul portafoglio tenant. Contatto: ${email}.`,
    }[lang];

    return {
      badge: titles[lang][0],
      title: titles[lang][1],
      seoDescription: titles[lang][2],
      reviewNotice: notice,
      sections: [
        { heading: h[0], paragraphs: [p1] },
        { heading: h[1], paragraphs: [p2] },
        { heading: h[2], paragraphs: [p3] },
        { heading: h[3], paragraphs: [p4] },
      ],
    };
  }

  // slug === 'takedown'
  const notice = {
    en: 'Pending qualified legal review prior to production activation. Reflects manual authority review and existing self-service /api/privacy/erase endpoint.',
    es: 'Traducción al español sujeta a revisión legal y lingüística; prevalece el texto inglés hasta su aprobación.',
    pt: 'Tradução para o português sujeita a revisão jurídica e linguística; o texto em inglês prevalece.',
    fr: 'Traduction française soumise à révision juridique et linguistique ; l’anglais prévaut jusqu’à approbation.',
    de: 'Deutsche Übersetzung vorbehaltlich rechtlicher Prüfung; die englische Fassung bleibt maßgeblich.',
    ar: 'ترجمة عربية قيد المراجعة القانونية واللغوية المختصة؛ يسود النص الإنجليزي حتى اعتماد الترجمة.',
    ru: 'Русский перевод ожидает юридической и лингвистической проверки; действует английская версия.',
    it: 'Traduzione italiana in attesa di revisione legale e linguistica; prevale il testo inglese fino ad approvazione.',
  }[lang];
  const titles: Record<LocaleCode, [string, string, string]> = {
    en: ['IP, Directory & Privacy Requests', 'Takedown, Corrections & PII Erasure', 'Submit IP takedown notices, directory listing corrections, opt-outs, or self-service public inquiry erasure.'],
    es: ['Retiro y Rectificación', 'Retiro, Correcciones y Eliminación de PII', 'Envíe avisos de PI, correcciones o eliminación de datos de consultas en Sino Trade Link.'],
    pt: ['Remoção e Retificação', 'Remoção, Correções e Exclusão de PII', 'Envie notificações de PI, correções de diretório ou exclusão de dados.'],
    fr: ['Retrait et Effacement', 'Retrait, Rectifications et Effacement PII', 'Soumettez des demandes de retrait PI, rectifications d’annuaire ou effacement de données.'],
    de: ['Rechte & Löschung', 'Löschung, Korrektur & PII-Entfernung', 'Reichen Sie IP-Beschwerden, Verzeichniskorrekturen oder Anträge auf Datenlöschung ein.'],
    ar: ['الإزالة وحقوق الخصوصية', 'الإزالة والتصحيح وحذف البيانات', 'تقديم إشعارات الملكية الفكرية أو تصحيح بيانات الدليل أو حذف البيانات الشخصية ذاتياً.'],
    ru: ['Удаление и исправление', 'Удаление контента, правки и отзыв согласия', 'Подача жалоб на ИС, исправлений каталога и удаление персональных данных.'],
    it: ['Rimozione e Privacy', 'Rimozione, Rettifica e Cancellazione PII', 'Invia segnalazioni PI, rettifiche di elenco o richieste di cancellazione dati.'],
  };
  const h1 = {
    en: '1. Listing Corrections, Removals & IP Complaints',
    es: '1. Correcciones de Directorio, Retiros y Propiedad Intelectual',
    pt: '1. Correções de Diretório, Remoções e Propriedade Intelectual',
    fr: '1. Rectifications d’Annuaire, Retraits et Propriété Intellectuelle',
    de: '1. Verzeichniskorrekturen, Entfernungen & Urheberrecht/Marken',
    ar: '1. تصحيح بيانات الدليل والإزالة وشكاوى الملكية الفكرية',
    ru: '1. Исправление, удаление записей каталога и жалобы на ИС',
    it: '1. Rettifiche Directory, Rimozioni e Proprietà Intellettuale',
  }[lang];
  const p1 = {
    en: `To report copyright or trademark infringement, request corrections to inaccurate directory business information, request listing removal, or opt out from commercial emails/messages, email ${takedownEmail} (legal contact: ${email}) or write to ${entity}, ${addr}.`,
    es: `Para reportar infracciones de propiedad intelectual, solicitar correcciones o retiro de una ficha del directorio, o darse de baja, escriba a ${takedownEmail} (contacto legal: ${email}) o a ${entity}, ${addr}.`,
    pt: `Para relatar infrações de propriedade intelectual, corrigir ou remover uma listagem ou cancelar comunicações comerciais, envie e-mail para ${takedownEmail} (jurídico: ${email}) ou escreva para ${entity}, ${addr}.`,
    fr: `Pour signaler une atteinte aux droits de propriété intellectuelle, rectifier ou retirer une fiche annuaire, ou vous désinscrire, écrivez à ${takedownEmail} (juridique : ${email}) ou par courrier à ${entity}, ${addr}.`,
    de: `Für Urheber-/Markenrechtsbeschwerden, Korrekturen oder Entfernungen von Verzeichniseinträgen sowie Werbe-Opt-Outs senden Sie bitte eine E-Mail an ${takedownEmail} (Rechtliches: ${email}) oder schreiben an ${entity}, ${addr}.`,
    ar: `للإبلاغ عن انتهاك حقوق الملكية الفكرية أو طلب تصحيح أو إزالة إدراج من الدليل أو إيقاف الرسائل التجارية، راسل ${takedownEmail} (البريد القانوني: ${email}) أو اكتب إلى ${entity}، ${addr}.`,
    ru: `Чтобы сообщить о нарушении интеллектуальных прав, запросить исправление/удаление карточки поставщика или отписаться от сообщений, напишите на ${takedownEmail} (юридический адрес: ${email}) или по адресу ${entity}, ${addr}.`,
    it: `Per segnalare violazioni di proprietà intellettuale, richiedere rettifiche o rimozione di una scheda directory o cancellarsi dalle comunicazioni, scrivi a ${takedownEmail} (legale: ${email}) o a ${entity}, ${addr}.`,
  }[lang];
  const bullets = {
    en: [
      'Required details: complainant or authorized representative name, return email/phone, exact listing URL or supplier ID, and requested action (correction, removal, opt-out, or IP notice).',
      'Review & processing: valid requests undergo manual review of authority and scope before updates are applied; confirmed opt-outs are suppressed promptly, while third-party search caches refresh on external crawl schedules.',
    ],
    es: [
      'Datos requeridos: nombre del solicitante/titular, correo o teléfono, URL exacta o ID de proveedor y acción solicitada.',
      'Revisión manual: verificamos la identidad y el alcance antes de aplicar cambios; los cachés externos de buscadores se actualizan según sus propios ciclos.',
    ],
    pt: [
      'Dados necessários: nome do requerente/representante, contato, URL exata ou ID do fornecedor e ação solicitada.',
      'Revisão manual: verificamos autoridade e escopo antes das atualizações; caches de buscadores atualizam conforme rastreamento externo.',
    ],
    fr: [
      'Informations requises : nom du demandeur/titulaire, coordonnées, URL exacte ou identifiant et nature de la demande.',
      'Examen manuel : nous vérifions la légitimité et le périmètre avant mise à jour ; l’indexation des moteurs de recherche dépend de leurs propres cycles.',
    ],
    de: [
      'Erforderliche Angaben: Name, Rückruf-/E-Mail-Kontakt, genaue URL oder Anbieter-ID sowie gewünschte Maßnahme.',
      'Manuelle Prüfung: Jeder Antrag wird vor Umsetzung auf Berechtigung und Umfang geprüft; Suchmaschinen-Caches aktualisieren sich extern.',
    ],
    ar: [
      'البيانات المطلوبة: الاسم وصفة مقدم الطلب وبريد/هاتف التواصل والرابط الدقيق أو رقم المورد والإجراء المطلوب.',
      'المراجعة اليدوية: تخضع الطلبات لمراجعة الصلاحية والنطاق قبل التحديث؛ وتخضع ذاكرة محركات البحث لدورات الفهرسة الخارجية.',
    ],
    ru: [
      'Необходимые данные: имя заявителя/правообладателя, контакты, точный URL или ID записи и суть запроса.',
      'Ручная проверка: запросы проверяются на полномочия и объём перед изменением базы; обновление кэша поисковых систем зависит от их индексации.',
    ],
    it: [
      'Dati richiesti: nome del richiedente/titolare, recapito, URL esatto o ID fornitore e azione richiesta.',
      'Verifica manuale: esaminiamo titolarità e ambito prima di applicare modifiche; le cache dei motori di ricerca si aggiornano esternamente.',
    ],
  }[lang];

  return {
    badge: titles[lang][0],
    title: titles[lang][1],
    seoDescription: titles[lang][2],
    reviewNotice: notice,
    sections: [{ heading: h1, paragraphs: [p1], bullets }],
  };
}
