-- Migration 019: Telegram One-Time Password (OTP) Login Engine

CREATE TABLE IF NOT EXISTS login_otps (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code        VARCHAR(6) NOT NULL,
  session_ref VARCHAR(64),
  attempts    INT NOT NULL DEFAULT 0,
  used        BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '5 minutes'),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_otps_active ON login_otps(code) WHERE used = FALSE;
CREATE INDEX IF NOT EXISTS idx_login_otps_user ON login_otps(user_id, created_at DESC);
