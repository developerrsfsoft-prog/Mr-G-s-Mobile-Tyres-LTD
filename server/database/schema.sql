PRAGMA foreign_keys = ON;

-- 1. Admins
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK(role IN ('admin', 'super_admin')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Business Settings (singleton id = 1)
CREATE TABLE IF NOT EXISTS business_settings (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  business_name TEXT NOT NULL,
  legal_name TEXT NOT NULL,
  company_number TEXT DEFAULT '',
  tagline TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  phone_display TEXT DEFAULT '',
  email TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  address_line1 TEXT DEFAULT '',
  address_line2 TEXT DEFAULT '',
  city TEXT DEFAULT '',
  county TEXT DEFAULT '',
  postcode TEXT DEFAULT '',
  country TEXT DEFAULT 'United Kingdom',
  show_map INTEGER NOT NULL DEFAULT 1 CHECK(show_map IN (0, 1)),
  map_embed_query TEXT DEFAULT '',
  facebook_url TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  google_business_url TEXT DEFAULT '',
  service_areas_summary TEXT DEFAULT '',
  emergency_callout_available INTEGER NOT NULL DEFAULT 1 CHECK(emergency_callout_available IN (0, 1)),
  opening_hours_json TEXT NOT NULL DEFAULT '{}',
  payment_methods_note TEXT DEFAULT '',
  website_settings_json TEXT NOT NULL DEFAULT '{}',
  pending_confirmations_json TEXT NOT NULL DEFAULT '[]',
  updated_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Pages
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  hero_heading TEXT NOT NULL,
  hero_subheading TEXT DEFAULT '',
  hero_image TEXT DEFAULT '',
  hero_image_alt TEXT DEFAULT '',
  cta_text TEXT DEFAULT '',
  cta_link TEXT DEFAULT '/book',
  content_json TEXT NOT NULL DEFAULT '{}',
  seo_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  updated_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. Services
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Mobile Tyre Services',
  short_description TEXT NOT NULL,
  hero_heading TEXT NOT NULL,
  hero_subheading TEXT DEFAULT '',
  full_description TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  image_alt TEXT DEFAULT '',
  icon_name TEXT DEFAULT 'Wrench',
  benefits_json TEXT NOT NULL DEFAULT '[]',
  process_steps_json TEXT NOT NULL DEFAULT '[]',
  faqs_json TEXT NOT NULL DEFAULT '[]',
  vehicle_types_json TEXT NOT NULL DEFAULT '[]',
  cta_text TEXT DEFAULT 'Book This Service',
  seo_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 1 CHECK(is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  created_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Locations
CREATE TABLE IF NOT EXISTS locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  postcode_prefix TEXT DEFAULT '',
  short_description TEXT NOT NULL,
  hero_heading TEXT NOT NULL,
  hero_subheading TEXT DEFAULT '',
  content TEXT NOT NULL,
  coverage_details TEXT DEFAULT '',
  roads_covered TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  image_alt TEXT DEFAULT '',
  faqs_json TEXT NOT NULL DEFAULT '[]',
  is_primary_base INTEGER NOT NULL DEFAULT 0 CHECK(is_primary_base IN (0, 1)),
  seo_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  created_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  vehicle_make TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vehicle_registration TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  tyre_size TEXT NOT NULL,
  tyre_quantity INTEGER NOT NULL DEFAULT 1 CHECK(tyre_quantity BETWEEN 1 AND 20),
  service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  additional_info TEXT DEFAULT '',
  location_address TEXT NOT NULL,
  postcode TEXT NOT NULL,
  access_instructions TEXT DEFAULT '',
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')),
  internal_notes TEXT DEFAULT '',
  updated_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. Enquiries
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  email TEXT NOT NULL,
  subject TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'Read', 'Replied', 'Archived')),
  internal_notes TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK(rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Facebook',
  review_date TEXT DEFAULT '',
  is_verified INTEGER NOT NULL DEFAULT 1 CHECK(is_verified IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 9. Gallery Images
CREATE TABLE IF NOT EXISTS gallery_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  caption TEXT DEFAULT '',
  alt_text TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Mobile Fitting',
  image_url TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  uploaded_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10. FAQs
CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK(is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 11. SEO Settings (singleton id = 1)
CREATE TABLE IF NOT EXISTS seo_settings (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  site_name TEXT NOT NULL,
  title_template TEXT NOT NULL DEFAULT '%s | Mr G''s Mobile Tyres LTD',
  default_title TEXT NOT NULL,
  default_description TEXT NOT NULL,
  default_og_image TEXT DEFAULT '',
  canonical_base_url TEXT NOT NULL DEFAULT 'http://localhost:5173',
  robots_txt TEXT NOT NULL,
  local_business_type TEXT DEFAULT 'TireShop',
  price_range TEXT DEFAULT '',
  geo_lat TEXT DEFAULT '',
  geo_lng TEXT DEFAULT '',
  updated_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 12. Activity Logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  details TEXT DEFAULT '',
  ip_address TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);
CREATE INDEX IF NOT EXISTS idx_services_slug ON services(slug);
CREATE INDEX IF NOT EXISTS idx_services_published_order ON services(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_locations_slug ON locations(slug);
CREATE INDEX IF NOT EXISTS idx_locations_published_order ON locations(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_bookings_reference ON bookings(reference);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_preferred_date ON bookings(preferred_date);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_testimonials_published ON testimonials(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_published ON gallery_images(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_faqs_category_published ON faqs(category, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
