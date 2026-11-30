CREATE TABLE conversations (
  id UUID PRIMARY KEY,
  name TEXT,
  folder TEXT,
  is_group BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
