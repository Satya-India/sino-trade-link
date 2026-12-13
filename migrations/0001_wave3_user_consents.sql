-- Migration 0001: Wave 3 Versioned User Consents Audit Table (sinotradelink-db)

CREATE TABLE IF NOT EXISTS user_consents (
  id TEXT PRIMARY KEY,
  user_or_subject_id TEXT NOT NULL,
  consent_type TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  accepted_at INTEGER NOT NULL DEFAULT (unixepoch()),
  ip_hash TEXT NOT NULL,
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_user_consents_subject
  ON user_consents(user_or_subject_id, consent_type, accepted_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_consents_type_ver
  ON user_consents(consent_type, policy_version, accepted_at DESC);
