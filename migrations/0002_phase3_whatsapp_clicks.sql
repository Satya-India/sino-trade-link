-- Migration 0002: Phase 3 First-Party WhatsApp Click Telemetry (sinotradelink-db)
-- Additive schema only. Production capture and scheduled cleanup remain inactive until
-- PUBLIC_WA_TRACKING_ENABLED="true" and PUBLIC_WA_CLEANUP_ENABLED="true" following legal review.
--
-- Rollback policy:
--   1. Disable PUBLIC_WA_TRACKING_ENABLED, PUBLIC_WA_REFERENCE_ENABLED, and PUBLIC_WA_CLEANUP_ENABLED first.
--   2. Preserve already-collected click records under the approved 90-day retention policy;
--      do NOT automatically drop whatsapp_clicks on application rollback.

CREATE TABLE IF NOT EXISTS whatsapp_clicks (
  event_id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL UNIQUE,
  clicked_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER NOT NULL,
  source_page TEXT NOT NULL,
  cta_source TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  search_keyword TEXT NOT NULL DEFAULT '',
  supplier_id TEXT NOT NULL DEFAULT '',
  product_category TEXT NOT NULL DEFAULT '',
  country_corridor TEXT NOT NULL DEFAULT '',
  traffic_source TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT 'website_whatsapp',
  status TEXT NOT NULL DEFAULT 'WhatsApp Clicked'
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_clicked_at
  ON whatsapp_clicks(clicked_at DESC);

CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_expires_at
  ON whatsapp_clicks(expires_at);

CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_cta_source
  ON whatsapp_clicks(cta_source, clicked_at DESC);

CREATE INDEX IF NOT EXISTS idx_whatsapp_clicks_supplier_id
  ON whatsapp_clicks(supplier_id, clicked_at DESC);
