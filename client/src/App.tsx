import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { ScrollToTop } from './components/ScrollToTop';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { AreasPage } from './pages/AreasPage';
import { LocationDetailPage } from './pages/LocationDetailPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { FaqsPage } from './pages/FaqsPage';
import { GalleryPage } from './pages/GalleryPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Code-split Admin Dashboard bundle for optimal public page performance
const AdminLayout = lazy(() => import('./layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminBookingsPage = lazy(() =>
  import('./pages/admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage }))
);
const AdminServicesPage = lazy(() =>
  import('./pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage }))
);
const AdminLocationsPage = lazy(() =>
  import('./pages/admin/AdminLocationsPage').then((m) => ({ default: m.AdminLocationsPage }))
);
const AdminPagesPage = lazy(() => import('./pages/admin/AdminPagesPage').then((m) => ({ default: m.AdminPagesPage })));
const AdminGalleryPage = lazy(() =>
  import('./pages/admin/AdminGalleryPage').then((m) => ({ default: m.AdminGalleryPage }))
);
const AdminTestimonialsPage = lazy(() =>
  import('./pages/admin/AdminTestimonialsPage').then((m) => ({ default: m.AdminTestimonialsPage }))
);
const AdminFaqsPage = lazy(() => import('./pages/admin/AdminFaqsPage').then((m) => ({ default: m.AdminFaqsPage })));
const AdminBusinessPage = lazy(() =>
  import('./pages/admin/AdminBusinessPage').then((m) => ({ default: m.AdminBusinessPage }))
);
const AdminContactPage = lazy(() =>
  import('./pages/admin/AdminContactPage').then((m) => ({ default: m.AdminContactPage }))
);
const AdminHoursPage = lazy(() => import('./pages/admin/AdminHoursPage').then((m) => ({ default: m.AdminHoursPage })));
const AdminSeoPage = lazy(() => import('./pages/admin/AdminSeoPage').then((m) => ({ default: m.AdminSeoPage })));
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-slate-500">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:slug" element={<ServiceDetailPage />} />
                <Route path="/areas" element={<AreasPage />} />
                <Route path="/areas/:slug" element={<LocationDetailPage />} />
                <Route path="/book" element={<BookingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} />
                <Route path="/cookie-policy" element={<LegalPage slug="cookie-policy" />} />
                <Route path="/terms-and-conditions" element={<LegalPage slug="terms-and-conditions" />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Secure Admin Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="services" element={<AdminServicesPage />} />
                <Route path="locations" element={<AdminLocationsPage />} />
                <Route path="pages" element={<AdminPagesPage />} />
                <Route path="gallery" element={<AdminGalleryPage />} />
                <Route path="testimonials" element={<AdminTestimonialsPage />} />
                <Route path="faqs" element={<AdminFaqsPage />} />
                <Route path="business" element={<AdminBusinessPage />} />
                <Route path="contact" element={<AdminContactPage />} />
                <Route path="hours" element={<AdminHoursPage />} />
                <Route path="seo" element={<AdminSeoPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
