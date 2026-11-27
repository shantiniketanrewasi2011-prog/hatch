CREATE TABLE arythm_visitors (
  visitor_key TEXT PRIMARY KEY,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  visit_count BIGINT NOT NULL DEFAULT 1
);
CREATE TABLE arythm_download_clicks (
  id BIGSERIAL PRIMARY KEY,
  visitor_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_arythm_downloads_created ON arythm_download_clicks(created_at DESC);
CREATE TABLE arythm_likes (
  visitor_key TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE arythm_comments (
  id BIGSERIAL PRIMARY KEY,
  visitor_key TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Listener',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','hidden')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_arythm_comments_status_created ON arythm_comments(status, created_at DESC);