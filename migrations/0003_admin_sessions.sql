CREATE TABLE IF NOT EXISTS arythm_admin_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS arythm_admin_sessions_expiry_idx ON arythm_admin_sessions (expires_at);