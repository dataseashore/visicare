-- =====================================================================
--  Visicare Eye Hospital - Core Schema
--  Compatible with PostgreSQL 12+
--  Creates database objects used by the app (patients, services, bills,
--  inventory, surgeries, lookups, doctors, users) + seed data.
-- =====================================================================

BEGIN;

-- Optional but recommended for good numeric math
SET CLIENT_ENCODING = 'UTF8';
SET STANDARD_CONFORMING_STRINGS = ON;

-- -----------------------------
-- Hospitals (for branding/headers)
-- -----------------------------
CREATE TABLE IF NOT EXISTS hospitals (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  address_line  TEXT,
  gstin         TEXT,
  pan           TEXT,
  phone         TEXT,
  email         TEXT,
  created_at    TIMESTAMP NOT NULL DEFAULT now()
);

-- Seed your hospital (edit as needed)
INSERT INTO hospitals (name, address_line, gstin, pan)
VALUES
('Visicare Eye Hospital',
 'Chabhal Road, near Mahindra Enclave, Bypass, Tarn Taran Sahib, Punjab 143401',
 NULL, NULL)
ON CONFLICT DO NOTHING;

-- -----------------------------
-- Users (for login)
-- -----------------------------
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  phone         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT,
  role          TEXT NOT NULL DEFAULT 'admin',   -- admin / staff
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP NOT NULL DEFAULT now()
);

-- -----------------------------
-- Lookups
-- -----------------------------
CREATE TABLE IF NOT EXISTS genders (
  code  TEXT PRIMARY KEY,   -- 'M', 'F', 'O'
  label TEXT NOT NULL
);

INSERT INTO genders (code, label) VALUES
('M','Male'), ('F','Female'), ('O','Other')
ON CONFLICT (code) DO NOTHING;

-- -----------------------------
-- Doctors
-- -----------------------------
CREATE TABLE IF NOT EXISTS doctors (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Seed the two doctors
INSERT INTO doctors (name, phone) VALUES
('Dr. Archana Mannan', NULL),
('Dr. Rashim Mannan',  NULL)
ON CONFLICT DO NOTHING;

-- -----------------------------
-- Patients & Visits
-- -----------------------------
CREATE TABLE IF NOT EXISTS patients (
  patient_id   TEXT PRIMARY KEY,         -- app generates (DOB + phone + mmyy)
  name         TEXT NOT NULL,
  mobile       TEXT NOT NULL UNIQUE,
  dob          DATE,
  gender       TEXT REFERENCES genders(code),
  address      TEXT,
  created_at   TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at);

CREATE TABLE IF NOT EXISTS visits (
  id          SERIAL PRIMARY KEY,
  patient_id  TEXT NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  visit_date  TIMESTAMP NOT NULL DEFAULT now(),
  visit_type  TEXT NOT NULL DEFAULT 'OPD',  -- OPD / Diagnostic / Procedure / OT
  doctor_id   INT REFERENCES doctors(id),
  notes       TEXT
);

CREATE INDEX IF NOT EXISTS idx_visits_patient ON visits(patient_id);
CREATE INDEX IF NOT EXISTS idx_visits_visit_date ON visits(visit_date);

-- -----------------------------
-- Services (OPD / Diagnostic / Procedure)
-- -----------------------------
CREATE TABLE IF NOT EXISTS services (
  service_id    SERIAL PRIMARY KEY,
  code          TEXT UNIQUE NOT NULL,                     -- e.g. 'CONSULT', 'OCT_MAC'
  name          TEXT NOT NULL,
  category      TEXT NOT NULL CHECK (category IN ('OPD','Diagnostic','Procedure')),
  rate          NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_rate      NUMERIC(5,2)  NOT NULL DEFAULT 0,
  sac_code      TEXT,
  eye_required  BOOLEAN NOT NULL DEFAULT FALSE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);
CREATE INDEX IF NOT EXISTS idx_services_active   ON services(is_active);

-- -----------------------------
-- Billing
-- -----------------------------
-- one global sequence for bill numbers
CREATE SEQUENCE IF NOT EXISTS bill_no_seq;

-- helper to generate bill_no, e.g. VISI-YYYYMMDD-0001
CREATE OR REPLACE FUNCTION gen_bill_no()
RETURNS TEXT AS $$
BEGIN
  RETURN 'VISI-' || to_char(now(), 'YYYYMMDD') || '-' ||
         lpad(nextval('bill_no_seq')::text, 4, '0');
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS bills (
  id              SERIAL PRIMARY KEY,
  bill_no         TEXT UNIQUE NOT NULL DEFAULT gen_bill_no(),
  date            TIMESTAMP NOT NULL DEFAULT now(),
  patient_id      TEXT NOT NULL REFERENCES patients(patient_id),
  visit_id        INT REFERENCES visits(id),
  doctor_id       INT REFERENCES doctors(id),
  gross_amount    NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
  net_amount      NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_method  TEXT,     -- CASH / UPI / CARD / OTHER
  payment_ref     TEXT
);

CREATE INDEX IF NOT EXISTS idx_bills_date ON bills(date);
CREATE INDEX IF NOT EXISTS idx_bills_patient ON bills(patient_id);

CREATE TABLE IF NOT EXISTS bill_items (
  id            SERIAL PRIMARY KEY,
  bill_id       INT NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  service_id    INT REFERENCES services(service_id),
  description   TEXT NOT NULL,
  eye           TEXT NOT NULL DEFAULT '-' CHECK (eye IN ('OD','OS','OU','-')),
  qty           NUMERIC(10,2) NOT NULL DEFAULT 1,
  rate          NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_pct  NUMERIC(5,2)  NOT NULL DEFAULT 0,
  tax_pct       NUMERIC(5,2)  NOT NULL DEFAULT 0,
  line_total    NUMERIC(12,2) NOT NULL DEFAULT 0    -- already-discounted (and taxed if you choose)
);

CREATE INDEX IF NOT EXISTS idx_bill_items_bill ON bill_items(bill_id);

-- -----------------------------
-- Surgeries (OT Scheduling)
-- -----------------------------
CREATE TABLE IF NOT EXISTS surgeries (
  id            SERIAL PRIMARY KEY,
  patient_id    TEXT NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
  service_id    INT REFERENCES services(service_id),
  doctor_id     INT REFERENCES doctors(id),
  scheduled_at  TIMESTAMP NOT NULL,
  status        TEXT NOT NULL DEFAULT 'Scheduled'  -- Scheduled / Completed / Cancelled / Postponed
               CHECK (status IN ('Scheduled','Completed','Cancelled','Postponed')),
  notes         TEXT,
  est_cost      NUMERIC(12,2) DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_surgeries_scheduled ON surgeries(scheduled_at);

-- -----------------------------
-- Inventory
-- -----------------------------
CREATE TABLE IF NOT EXISTS inventory_items (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sku          TEXT UNIQUE,                                -- SKU or code
  name         TEXT NOT NULL,
  unit         TEXT DEFAULT 'pcs',
  unit_cost    NUMERIC(12,2) NOT NULL DEFAULT 0,
  gst_pct      NUMERIC(5,2)  NOT NULL DEFAULT 0,
  min_level    NUMERIC(12,2) NOT NULL DEFAULT 0,
  qty_on_hand  NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMP NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_inventory_items_sku ON inventory_items(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_items_active ON inventory_items(is_active);

CREATE TABLE IF NOT EXISTS inventory_txns (
  id         SERIAL PRIMARY KEY,
  item_id    INT NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  txn_type   TEXT NOT NULL CHECK (txn_type IN ('IN','OUT','ADJUST')),
  qty        NUMERIC(12,2) NOT NULL,
  unit_cost  NUMERIC(12,2) NOT NULL DEFAULT 0,
  ref_no     TEXT,
  notes      TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_txns_item ON inventory_txns(item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_txns_created ON inventory_txns(created_at);

-- -----------------------------
-- Helpful Views (optional)
-- -----------------------------
-- Daily revenue summary
CREATE OR REPLACE VIEW vw_revenue_daily AS
SELECT
  date::date AS day,
  COUNT(*)   AS bills,
  SUM(net_amount) AS revenue
FROM bills
GROUP BY date::date;

-- -----------------------------
-- Done
-- -----------------------------
COMMIT;

-- ==============================================================
-- Notes
-- - The app generates patient_id and bill line totals in code.
-- - If you want DB-calculated line totals/taxes, add a trigger.
-- - Users are created via the /auth/bootstrap-admin endpoint.
-- - Services table covers OPD / Diagnostic / Procedure catalogs.
-- - Inventory keeps running qty_on_hand; quick stock entry routes
--   adjust it (no trigger needed).
-- ==============================================================

