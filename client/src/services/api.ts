import type {
  AdminUser,
  BackupFile,
  BookingRecord,
  BusinessSettings,
  DashboardOverview,
  EnquiryRecord,
  FaqItem,
  GalleryImageItem,
  LocationItem,
  PageRecord,
  SeoSettings,
  ServiceItem,
  TestimonialItem,
} from '../types';

const API_BASE = '/api';

export class ApiError extends Error {
  status: number;
  details?: Array<{ field: string; message: string }>;

  constructor(message: string, status: number, details?: Array<{ field: string; message: string }>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed with status ${response.status}`,
      response.status,
      data?.details
    );
  }

  return data as T;
}

export const api = {
  // Public & Shared
  getSettings: () => request<{ settings: BusinessSettings }>('/settings'),
  updateSettings: (payload: Partial<BusinessSettings>) =>
    request<{ settings: BusinessSettings }>('/settings', { method: 'PUT', body: JSON.stringify(payload) }),

  getSeo: () => request<{ seo: SeoSettings }>('/seo'),
  updateSeo: (payload: Partial<SeoSettings>) =>
    request<{ seo: SeoSettings }>('/seo', { method: 'PUT', body: JSON.stringify(payload) }),

  getPages: (all = false) => request<{ pages: PageRecord[] }>(`/pages${all ? '?all=true' : ''}`),
  getPage: (slug: string) => request<{ page: PageRecord }>(`/pages/${encodeURIComponent(slug)}`),
  createPage: (payload: Partial<PageRecord>) =>
    request<{ page: PageRecord }>('/pages', { method: 'POST', body: JSON.stringify(payload) }),
  updatePage: (id: number, payload: Partial<PageRecord>) =>
    request<{ page: PageRecord }>(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  getServices: (all = false) => request<{ services: ServiceItem[] }>(`/services${all ? '?all=true' : ''}`),
  getService: (slug: string) => request<{ service: ServiceItem }>(`/services/${encodeURIComponent(slug)}`),
  createService: (payload: Partial<ServiceItem>) =>
    request<{ service: ServiceItem }>('/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateService: (id: number, payload: Partial<ServiceItem>) =>
    request<{ service: ServiceItem }>(`/services/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteService: (id: number) => request<{ message: string }>(`/services/${id}`, { method: 'DELETE' }),

  getLocations: (all = false) => request<{ locations: LocationItem[] }>(`/locations${all ? '?all=true' : ''}`),
  getLocation: (slug: string) => request<{ location: LocationItem }>(`/locations/${encodeURIComponent(slug)}`),
  createLocation: (payload: Partial<LocationItem>) =>
    request<{ location: LocationItem }>('/locations', { method: 'POST', body: JSON.stringify(payload) }),
  updateLocation: (id: number, payload: Partial<LocationItem>) =>
    request<{ location: LocationItem }>(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteLocation: (id: number) => request<{ message: string }>(`/locations/${id}`, { method: 'DELETE' }),

  getTestimonials: (all = false) =>
    request<{ testimonials: TestimonialItem[] }>(`/testimonials${all ? '?all=true' : ''}`),
  createTestimonial: (payload: Partial<TestimonialItem>) =>
    request<{ testimonial: TestimonialItem }>('/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  updateTestimonial: (id: number, payload: Partial<TestimonialItem>) =>
    request<{ testimonial: TestimonialItem }>(`/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTestimonial: (id: number) => request<{ message: string }>(`/testimonials/${id}`, { method: 'DELETE' }),

  getFaqs: (params?: { all?: boolean; featured?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.all) qs.set('all', 'true');
    if (params?.featured) qs.set('featured', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ faqs: FaqItem[] }>(`/faqs${suffix}`);
  },
  createFaq: (payload: Partial<FaqItem>) =>
    request<{ faq: FaqItem }>('/faqs', { method: 'POST', body: JSON.stringify(payload) }),
  updateFaq: (id: number, payload: Partial<FaqItem>) =>
    request<{ faq: FaqItem }>(`/faqs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteFaq: (id: number) => request<{ message: string }>(`/faqs/${id}`, { method: 'DELETE' }),

  getGallery: (all = false) => request<{ images: GalleryImageItem[] }>(`/gallery${all ? '?all=true' : ''}`),
  createGalleryImage: (payload: Partial<GalleryImageItem>) =>
    request<{ image: GalleryImageItem }>('/gallery', { method: 'POST', body: JSON.stringify(payload) }),
  updateGalleryImage: (id: number, payload: Partial<GalleryImageItem>) =>
    request<{ image: GalleryImageItem }>(`/gallery/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteGalleryImage: (id: number) => request<{ message: string }>(`/gallery/${id}`, { method: 'DELETE' }),

  // Bookings
  createBooking: (payload: Record<string, unknown>) =>
    request<{ booking: BookingRecord; message: string; notificationSent: boolean }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getBookings: (filters?: { status?: string; date?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (filters?.status && filters.status !== 'All') qs.set('status', filters.status);
    if (filters?.date) qs.set('date', filters.date);
    if (filters?.search) qs.set('search', filters.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ bookings: BookingRecord[] }>(`/bookings${suffix}`);
  },
  getBooking: (id: number) => request<{ booking: BookingRecord }>(`/bookings/${id}`),
  updateBooking: (id: number, payload: Partial<BookingRecord>) =>
    request<{ booking: BookingRecord }>(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBooking: (id: number) => request<{ message: string }>(`/bookings/${id}`, { method: 'DELETE' }),

  // Enquiries
  createEnquiry: (payload: Record<string, unknown>) =>
    request<{ enquiry: EnquiryRecord; message: string }>('/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getEnquiries: (status?: string) =>
    request<{ enquiries: EnquiryRecord[] }>(`/enquiries${status && status !== 'All' ? `?status=${status}` : ''}`),
  updateEnquiry: (id: number, payload: Partial<EnquiryRecord>) =>
    request<{ enquiry: EnquiryRecord }>(`/enquiries/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEnquiry: (id: number) => request<{ message: string }>(`/enquiries/${id}`, { method: 'DELETE' }),

  // Auth
  login: (email: string, password: string) =>
    request<{ admin: AdminUser }>('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request<{ message: string }>('/admin/logout', { method: 'POST' }),
  getMe: () => request<{ admin: AdminUser }>('/admin/me'),
  updatePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/admin/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Dashboard & Backups
  getDashboardOverview: () => request<DashboardOverview>('/dashboard/overview'),
  getBackups: () => request<{ backups: BackupFile[] }>('/dashboard/backups'),
  createBackup: () => request<{ backup: BackupFile }>('/dashboard/backups', { method: 'POST' }),

  // Image Upload
  uploadImage: (file: File, folder = 'media') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    return request<{ image: { filename: string; url: string; width: number; height: number; size: number } }>(
      '/uploads',
      {
        method: 'POST',
        body: formData,
      }
    );
  },
};
