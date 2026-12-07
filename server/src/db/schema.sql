CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('customer','driver','admin')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  password_hash text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','banned')),
  phone_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq ON users (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_uq ON users (phone) WHERE phone IS NOT NULL;

CREATE TABLE IF NOT EXISTS otp_codes (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts int NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS otp_codes_user_idx ON otp_codes (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS customers (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  saved_locations jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS drivers (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  approval_status text NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending','approved','rejected')),
  rejection_reason text,
  is_online boolean NOT NULL DEFAULT false,
  rating numeric(3,2) NOT NULL DEFAULT 0,
  rating_count int NOT NULL DEFAULT 0,
  last_lat double precision,
  last_lng double precision,
  last_seen_at timestamptz,
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  admin_level text NOT NULL DEFAULT 'admin' CHECK (admin_level IN ('admin','super_admin'))
);

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES drivers(user_id) ON DELETE CASCADE,
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('auto','mini_cab','sedan','suv')),
  registration_number text NOT NULL UNIQUE,
  model text,
  color text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS driver_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES drivers(user_id) ON DELETE CASCADE,
  doc_type text NOT NULL CHECK (doc_type IN ('profile_photo','driving_licence','vehicle_registration','vehicle_documents','identity_proof','other')),
  file_path text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  note text,
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS driver_documents_driver_idx ON driver_documents (driver_id);

CREATE TABLE IF NOT EXISTS fare_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL DEFAULT 'DEFAULT',
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('auto','mini_cab','sedan','suv')),
  base_fare numeric(8,2) NOT NULL DEFAULT 0,
  min_per_km numeric(8,2) NOT NULL,
  suggested_per_km numeric(8,2) NOT NULL,
  max_per_km numeric(8,2) NOT NULL,
  emergency_per_km numeric(8,2) NOT NULL,
  night_multiplier numeric(4,2) NOT NULL DEFAULT 1,
  additional_charge numeric(8,2) NOT NULL DEFAULT 0,
  updated_by uuid REFERENCES users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (city, vehicle_type),
  CHECK (min_per_km <= suggested_per_km AND suggested_per_km <= max_per_km)
);

CREATE TABLE IF NOT EXISTS rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(user_id),
  driver_id uuid REFERENCES drivers(user_id),
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('auto','mini_cab','sedan','suv')),
  is_emergency boolean NOT NULL DEFAULT false,
  pickup_address text NOT NULL,
  pickup_lat double precision NOT NULL,
  pickup_lng double precision NOT NULL,
  drop_address text NOT NULL,
  drop_lat double precision NOT NULL,
  drop_lng double precision NOT NULL,
  distance_km numeric(8,2) NOT NULL CHECK (distance_km > 0),
  duration_min int,
  city text NOT NULL DEFAULT 'DEFAULT',
  min_fare numeric(10,2),
  suggested_fare numeric(10,2),
  max_fare numeric(10,2),
  fixed_fare numeric(10,2),
  final_fare numeric(10,2),
  status text NOT NULL CHECK (status IN ('BIDDING','SEARCHING','CONFIRMED','ARRIVED','IN_PROGRESS','COMPLETED','CANCELLED','EXPIRED')),
  bidding_expires_at timestamptz,
  start_otp text,
  cancel_reason text,
  confirmed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rides_status_expiry_idx ON rides (status, bidding_expires_at);
CREATE INDEX IF NOT EXISTS rides_customer_idx ON rides (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS rides_driver_idx ON rides (driver_id, created_at DESC);
-- A driver can hold only one live ride at a time.
CREATE UNIQUE INDEX IF NOT EXISTS one_live_ride_per_driver ON rides (driver_id) WHERE status IN ('CONFIRMED','ARRIVED','IN_PROGRESS');

CREATE TABLE IF NOT EXISTS bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  driver_id uuid NOT NULL REFERENCES drivers(user_id),
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  eta_minutes int,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','ACCEPTED','NOT_SELECTED','WITHDRAWN')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ride_id, driver_id)
);
CREATE INDEX IF NOT EXISTS bids_ride_idx ON bids (ride_id);
CREATE INDEX IF NOT EXISTS bids_driver_idx ON bids (driver_id);
-- Only one bid can ever win a ride.
CREATE UNIQUE INDEX IF NOT EXISTS one_accepted_bid_per_ride ON bids (ride_id) WHERE status = 'ACCEPTED';

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid NOT NULL REFERENCES rides(id),
  method text NOT NULL CHECK (method IN ('cash','upi','razorpay')),
  amount numeric(10,2) NOT NULL CHECK (amount >= 0),
  additional_charges numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payments_ride_idx ON payments (ride_id);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid NOT NULL REFERENCES rides(id),
  reviewer_id uuid NOT NULL REFERENCES users(id),
  reviewee_id uuid NOT NULL REFERENCES users(id),
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ride_id, reviewer_id)
);

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid REFERENCES rides(id),
  complainant_id uuid NOT NULL REFERENCES users(id),
  against_user_id uuid REFERENCES users(id),
  category text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','investigating','resolved','dismissed')),
  driver_response text,
  admin_note text,
  resolved_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(user_id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  data jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS driver_penalties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES drivers(user_id),
  ride_id uuid REFERENCES rides(id),
  complaint_id uuid REFERENCES complaints(id),
  penalty_type text NOT NULL CHECK (penalty_type IN ('warning','suspension','ban_review','ban')),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','confirmed','dismissed')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS driver_penalties_driver_idx ON driver_penalties (driver_id);

-- The backend connects as the database owner, which bypasses RLS. With RLS on and no policies,
-- Supabase's public Data API (anon / authenticated roles) cannot read anything.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE fare_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_penalties ENABLE ROW LEVEL SECURITY;
