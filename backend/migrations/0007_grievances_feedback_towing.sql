CREATE TABLE IF NOT EXISTS grievances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  contact_phone text NOT NULL,
  contact_email text,
  booking_reference text,
  category text NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED')),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS grievances_created_idx ON grievances (created_at DESC);

ALTER TABLE grievances ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS customer_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  contact_phone text,
  vehicle_slug text,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customer_feedback_published_idx
  ON customer_feedback (is_published, created_at DESC);

ALTER TABLE customer_feedback ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'customer_feedback' AND policyname = 'Public can read published customer feedback'
  ) THEN
    CREATE POLICY "Public can read published customer feedback"
      ON customer_feedback FOR SELECT
      USING (is_published = true);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS towing_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  service_type text NOT NULL,
  vehicle_details text NOT NULL,
  pickup_location text NOT NULL,
  contact_phone text NOT NULL,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'DISPATCHED', 'RESOLVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS towing_requests_created_idx ON towing_requests (created_at DESC);

ALTER TABLE towing_requests ENABLE ROW LEVEL SECURITY;
