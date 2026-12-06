CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  display_name  TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Plain-text password kept only so the admin can print login cards
-- (short lab passwords for group accounts; never set for admins).
ALTER TABLE users ADD COLUMN IF NOT EXISTS card_password TEXT;

-- Names of the students in each group, entered on first login
CREATE TABLE IF NOT EXISTS group_members (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS group_members_user ON group_members (user_id, position);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS challenges (
  id             SERIAL PRIMARY KEY,
  slug           TEXT UNIQUE NOT NULL,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  points         INTEGER NOT NULL DEFAULT 10,
  max_attempts   INTEGER,              -- NULL = unlimited
  title_en       TEXT NOT NULL,
  title_bn       TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_bn TEXT NOT NULL,
  hint_en        TEXT,
  hint_bn        TEXT,
  flag           TEXT NOT NULL,
  visible        BOOLEAN NOT NULL DEFAULT TRUE
);

-- If set, HEAT{<live IP address of this website>} is also a correct answer (challenge 3).
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS dns_flag TEXT;

CREATE TABLE IF NOT EXISTS submissions (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  answer       TEXT NOT NULL,
  correct      BOOLEAN NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- a group can solve each challenge only once
CREATE UNIQUE INDEX IF NOT EXISTS submissions_one_solve
  ON submissions (user_id, challenge_id) WHERE correct;

CREATE INDEX IF NOT EXISTS submissions_user_challenge
  ON submissions (user_id, challenge_id);

-- Step-by-step solution, shown to groups only after the admin opens the solutions.
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS solution_en TEXT;
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS solution_bn TEXT;
