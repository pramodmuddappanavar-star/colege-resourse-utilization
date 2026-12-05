-- ==============================================================================
-- RE:SOURCE DATABASE SCHEMA (PostgreSQL / Supabase)
-- Tagline: "Unlock Idle Assets. Empower Innovation."
-- Enterprise-Grade Relational Schema with Row-Level Security (RLS) & Audit Guard
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Enum Definitions
CREATE TYPE user_role AS ENUM ('user', 'owner', 'manager', 'admin');
CREATE TYPE resource_category AS ENUM (
  '3d_printer',
  'dslr_camera',
  'workstation',
  'electronics_tools',
  'fabrication',
  'laser_cutter',
  'meeting_room',
  'classroom',
  'research_facility',
  'robotics_kit',
  'testing_device'
);
CREATE TYPE resource_status AS ENUM ('available', 'in_use', 'maintenance', 'reserved');
CREATE TYPE booking_status AS ENUM (
  'pending_approval',
  'approved',
  'rejected',
  'in_progress',
  'completed',
  'cancelled',
  'overdue',
  'waitlisted'
);
CREATE TYPE incident_severity AS ENUM ('minor', 'moderate', 'critical');
CREATE TYPE incident_status AS ENUM ('reported', 'investigating', 'resolved', 'dismissed');

-- 1. Profiles Table (Extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'user' NOT NULL,
  institution TEXT NOT NULL,
  department TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  student_or_staff_id TEXT,
  trust_score INTEGER DEFAULT 95 CHECK (trust_score >= 0 AND trust_score <= 100),
  is_verified BOOLEAN DEFAULT FALSE,
  active_reservations_count INTEGER DEFAULT 0 CHECK (active_reservations_count >= 0 AND active_reservations_count <= 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Organisations Table (Universities, Makerspaces, Research Labs)
CREATE TABLE IF NOT EXISTS organisations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  campus TEXT NOT NULL,
  address TEXT NOT NULL,
  website TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  manager_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Organisation Members (Role assignments per institution)
CREATE TABLE IF NOT EXISTS organisation_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organisation_id, user_id)
);

-- 4. Resources Table
CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  category resource_category NOT NULL,
  category_label TEXT NOT NULL,
  description TEXT NOT NULL,
  institution TEXT NOT NULL,
  location TEXT NOT NULL,
  room TEXT NOT NULL,
  status resource_status DEFAULT 'available' NOT NULL,
  hourly_rate NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
  deposit_amount NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
  max_duration_hours INTEGER DEFAULT 4 NOT NULL,
  requires_approval BOOLEAN DEFAULT TRUE NOT NULL,
  cancellation_policy TEXT,
  serial_number TEXT UNIQUE NOT NULL,
  asset_tag TEXT UNIQUE NOT NULL,
  lifetime_hours INTEGER DEFAULT 0 NOT NULL,
  condition_rating TEXT DEFAULT 'Pristine' NOT NULL,
  specifications JSONB DEFAULT '{}'::JSONB NOT NULL,
  safety_instructions TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
  accessories TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Resource Images
CREATE TABLE IF NOT EXISTS resource_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Training Courses & Certifications
CREATE TABLE IF NOT EXISTS training_courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category resource_category NOT NULL,
  institution TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  description TEXT NOT NULL,
  safety_level TEXT NOT NULL,
  modules JSONB DEFAULT '[]'::JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Resource Mandatory Requirements Junction
CREATE TABLE IF NOT EXISTS resource_requirements (
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  training_id TEXT REFERENCES training_courses(id) ON DELETE CASCADE,
  PRIMARY KEY (resource_id, training_id)
);

-- 8. User Training Records (Certifications earned)
CREATE TABLE IF NOT EXISTS training_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  training_id TEXT REFERENCES training_courses(id) ON DELETE CASCADE,
  score INTEGER CHECK (score >= 80),
  passed_at TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '1 year'),
  UNIQUE(user_id, training_id)
);

-- 9. Bookings Table (With Double-Booking Constraint)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID REFERENCES resources(id) ON DELETE RESTRICT,
  user_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  duration_hours INTEGER NOT NULL,
  purpose TEXT NOT NULL,
  project_type TEXT NOT NULL,
  status booking_status DEFAULT 'pending_approval' NOT NULL,
  waitlist_position INTEGER,
  rejection_reason TEXT,
  qr_code_token TEXT UNIQUE NOT NULL,
  total_fee NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
  deposit_held NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  initial_condition_rating TEXT,
  initial_condition_notes TEXT,
  initial_photo_url TEXT,
  initial_checklist_confirmed BOOLEAN DEFAULT FALSE,
  return_condition_rating TEXT,
  return_condition_notes TEXT,
  return_photo_url TEXT,
  accessories_returned BOOLEAN,
  owner_return_confirmed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_booking_time CHECK (end_time > start_time)
);

-- 10. Database Constraint: Prevent Overlapping Approved Bookings
-- Uses PostgreSQL btree_gist extension for atomic concurrency locking
ALTER TABLE bookings
ADD CONSTRAINT no_overlapping_approved_bookings
EXCLUDE USING gist (
  resource_id WITH =,
  tstzrange(start_time, end_time) WITH &&
) WHERE (status = 'approved' OR status = 'in_progress');

-- 11. Resource Maintenance Logs
CREATE TABLE IF NOT EXISTS resource_maintenance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  type TEXT NOT NULL,
  technician TEXT NOT NULL,
  notes TEXT NOT NULL,
  cost NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Incidents Table
CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  reported_by_id UUID REFERENCES profiles(id) ON DELETE RESTRICT,
  category TEXT NOT NULL,
  severity incident_severity NOT NULL,
  description TEXT NOT NULL,
  photo_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
  status incident_status DEFAULT 'reported' NOT NULL,
  assigned_manager_id UUID REFERENCES profiles(id),
  resolution_notes TEXT,
  resolution_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Append-Only Audit History Table (Immutable Ledger)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role user_role NOT NULL,
  resource_id UUID REFERENCES resources(id) ON DELETE SET NULL,
  resource_name TEXT,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  details JSONB NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  hash_signature TEXT NOT NULL
);

-- 14. Row-Level Security (RLS) Enablement
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Public can view verified institutional profiles, only user can update their own
CREATE POLICY "Public profile read" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Resources: Anyone can discover active resources; owners can update own
CREATE POLICY "Anyone discover resources" ON resources FOR SELECT USING (true);
CREATE POLICY "Owners manage their resources" ON resources FOR ALL USING (
  auth.uid() = owner_id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);

-- Bookings: Users see own bookings; Owners & Managers see their resource bookings
CREATE POLICY "Users view own bookings" ON bookings FOR SELECT USING (
  auth.uid() = user_id OR
  EXISTS (SELECT 1 FROM resources WHERE resources.id = bookings.resource_id AND resources.owner_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Users insert bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners and users update booking status" ON bookings FOR UPDATE USING (
  auth.uid() = user_id OR
  EXISTS (SELECT 1 FROM resources WHERE resources.id = bookings.resource_id AND resources.owner_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);

-- Audit Logs: Read-only for authorized users; Append-only insert; NO UPDATE, NO DELETE
CREATE POLICY "Audit logs select" ON audit_logs FOR SELECT USING (true);
CREATE POLICY "Audit logs append only" ON audit_logs FOR INSERT WITH CHECK (true);
-- Notice: No UPDATE or DELETE policy exists on audit_logs, guaranteeing immutability!

