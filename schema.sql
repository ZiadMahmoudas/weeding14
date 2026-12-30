CREATE TABLE IF NOT EXISTS rsvps (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  status VARCHAR(60) NOT NULL CHECK (status IN ('سأحضر بكل سرور', 'أعتذر عن الحضور')),
  message TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON rsvps (created_at DESC);
