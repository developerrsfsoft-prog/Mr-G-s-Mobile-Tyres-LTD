export interface OpeningHoursDay {
  day: string;
  status: string;
  open: string;
  close: string;
  is24Hours?: boolean;
}

export interface OpeningHoursConfig {
  emergency247?: boolean;
  note?: string;
  ownerConfirmed?: boolean;
  days?: OpeningHoursDay[];
}

export interface WebsiteSettingsConfig {
  announcementBarEnabled?: boolean;
  announcementBarText?: string;
  bookingNotice?: string;
  showFacebookRatingBadge?: boolean;
  facebookRatingText?: string;
  primaryBrandColor?: string;
}

export interface BusinessSettings {
  id: number;
  business_name: string;
  legal_name: string;
  company_number: string;
  tagline: string;
  short_description: string;
  logo_url: string;
  phone: string;
  phone_display: string;
  email: string;
  whatsapp: string;
  address_line1: string;
  address_line2: string;
  city: string;
  county: string;
  postcode: string;
  country: string;
  show_map: boolean;
  map_embed_query: string;
  facebook_url: string;
  instagram_url: string;
  google_business_url: string;
  service_areas_summary: string;
  emergency_callout_available: boolean;
  opening_hours: OpeningHoursConfig;
  payment_methods_note: string;
  website_settings: WebsiteSettingsConfig;
  pending_confirmations: string[];
  updated_at?: string;
}

export interface SeoSettings {
  id: number;
  site_name: string;
  title_template: string;
  default_title: string;
  default_description: string;
  default_og_image: string;
  canonical_base_url: string;
  robots_txt: string;
  local_business_type: string;
  price_range: string;
  geo_lat: string;
  geo_lng: string;
  updated_at?: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface SimpleFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  hero_heading: string;
  hero_subheading: string;
  full_description: string;
  image_url: string;
  image_alt: string;
  icon_name: string;
  benefits: string[];
  process_steps: ProcessStep[];
  faqs: SimpleFaq[];
  vehicle_types: string[];
  cta_text: string;
  seo_title: string;
  meta_description: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LocationItem {
  id: number;
  slug: string;
  name: string;
  region: string;
  postcode_prefix: string;
  short_description: string;
  hero_heading: string;
  hero_subheading: string;
  content: string;
  coverage_details: string;
  roads_covered: string;
  image_url: string;
  image_alt: string;
  faqs: SimpleFaq[];
  is_primary_base: boolean;
  seo_title: string;
  meta_description: string;
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PageRecord {
  id: number;
  slug: string;
  title: string;
  hero_heading: string;
  hero_subheading: string;
  hero_image: string;
  hero_image_alt: string;
  cta_text: string;
  cta_link: string;
  content: Record<string, any>;
  seo_title: string;
  meta_description: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export type BookingStatus = 'Pending' | 'Contacted' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface BookingRecord {
  id: number;
  reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_registration: string;
  vehicle_type: string;
  tyre_size: string;
  tyre_quantity: number;
  service_id: number | null;
  service_name: string;
  additional_info: string;
  location_address: string;
  postcode: string;
  access_instructions: string;
  preferred_date: string;
  preferred_time: string;
  status: BookingStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface EnquiryRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'Read' | 'Replied' | 'Archived';
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface TestimonialItem {
  id: number;
  author_name: string;
  rating: number;
  review_text: string;
  source: string;
  review_date: string;
  is_verified: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface GalleryImageItem {
  id: number;
  title: string;
  caption: string;
  alt_text: string;
  category: string;
  image_url: string;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
}

export interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
  service_id: number | null;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'super_admin';
}

export interface ActivityLogItem {
  id: number;
  admin_id: number | null;
  admin_name?: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface DashboardOverview {
  stats: {
    total: number;
    pending: number;
    contacted: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  contentCounts: {
    services: number;
    totalServices: number;
    locations: number;
    galleryImages: number;
    testimonials: number;
    faqs: number;
    newEnquiries: number;
    totalEnquiries: number;
  };
  recentBookings: BookingRecord[];
  recentEnquiries: EnquiryRecord[];
  recentActivity: ActivityLogItem[];
}

export interface BackupFile {
  filename: string;
  sizeBytes: number;
  createdAt: string;
}
