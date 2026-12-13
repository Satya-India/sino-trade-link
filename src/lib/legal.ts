export const LEGAL_POLICY_VERSION = '2026-12-07';

export const POLICY_VERSIONS = {
  privacy: LEGAL_POLICY_VERSION,
  terms: LEGAL_POLICY_VERSION,
  refund: LEGAL_POLICY_VERSION,
  takedown: LEGAL_POLICY_VERSION,
  inquiry_consent: LEGAL_POLICY_VERSION,
  supplier_application: LEGAL_POLICY_VERSION,
} as const;

export interface LegalConfig {
  LEGAL_ENTITY_NAME: string;
  LEGAL_ADDRESS: string;
  LEGAL_POSTAL: string;
  LEGAL_EMAIL: string;
  TAKEDOWN_EMAIL: string;
}

export const DEFAULT_LEGAL_CONFIG: LegalConfig = {
  LEGAL_ENTITY_NAME: 'Sino Trade Link / Sino Trade AI (LONGHONGMAOYI)',
  LEGAL_ADDRESS: '711 Dingfu Plaza, Futian Street, Yiwu City, Zhejiang Province, China',
  LEGAL_POSTAL: '322000',
  LEGAL_EMAIL: 'legal@sinotradelink.com',
  TAKEDOWN_EMAIL: 'satya@yiwutradelink.com',
};

function pickEnvValue(env: Record<string, unknown> | undefined, key: keyof LegalConfig): string {
  const val = env?.[key];
  if (typeof val === 'string' && val.trim()) return val.trim();
  if (typeof process !== 'undefined' && process?.env) {
    const pVal = process.env[key];
    if (typeof pVal === 'string' && pVal.trim()) return pVal.trim();
  }
  return DEFAULT_LEGAL_CONFIG[key];
}

export async function resolveLegalConfig(_locals?: any): Promise<LegalConfig> {
  let env: Record<string, unknown> = {};
  try {
    // @ts-ignore
    const cf = await import('cloudflare:workers');
    if (cf?.env) env = { ...cf.env };
  } catch {
    // Fallback outside workerd runtime
  }
  return {
    LEGAL_ENTITY_NAME: pickEnvValue(env, 'LEGAL_ENTITY_NAME'),
    LEGAL_ADDRESS: pickEnvValue(env, 'LEGAL_ADDRESS'),
    LEGAL_POSTAL: pickEnvValue(env, 'LEGAL_POSTAL'),
    LEGAL_EMAIL: pickEnvValue(env, 'LEGAL_EMAIL'),
    TAKEDOWN_EMAIL: pickEnvValue(env, 'TAKEDOWN_EMAIL'),
  };
}

const consentsTableReady = new WeakSet<object>();

export async function ensureUserConsentsTable(db: any): Promise<void> {
  if (!db || consentsTableReady.has(db)) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS user_consents (
      id TEXT PRIMARY KEY,
      user_or_subject_id TEXT NOT NULL,
      consent_type TEXT NOT NULL,
      policy_version TEXT NOT NULL,
      accepted_at INTEGER NOT NULL DEFAULT (unixepoch()),
      ip_hash TEXT NOT NULL,
      user_agent TEXT NOT NULL DEFAULT ''
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_consents_subject ON user_consents(user_or_subject_id, consent_type, accepted_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_consents_type_ver ON user_consents(consent_type, policy_version, accepted_at DESC)`)
  ]);
  consentsTableReady.add(db);
}
