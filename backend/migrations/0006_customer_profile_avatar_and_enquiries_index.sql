ALTER TABLE customer_profiles
  ADD COLUMN IF NOT EXISTS avatar_path text;

CREATE INDEX IF NOT EXISTS enquiries_customer_created_idx
  ON enquiries (customer_id, created_at DESC);
