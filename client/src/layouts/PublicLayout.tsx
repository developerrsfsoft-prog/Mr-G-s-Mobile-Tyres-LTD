import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Clock,
  Facebook,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Shield,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useSite } from '../context/SiteContext';

export function PublicLayout() {
  const { settings, services, locations } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const phoneHref = `tel:${settings?.phone || '+447709935346'}`;
  const phoneDisplay = settings?.phone_display || '07709 935346';
  const whatsappHref = settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : '';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-1 text-sm font-semibold transition-colors ${
      isActive
        ? 'text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-brand-red'
        : 'text-slate-300 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-white text-brand-charcoal">
      {/* Top 24/7 Emergency / Announcement Strip */}
      {settings?.website_settings?.announcementBarEnabled !== false && (
        <div className="bg-gradient-to-r from-brand-red-dark via-brand-red to-brand-red-dark text-brand-charcoal">
          <div className="container-site flex flex-wrap items-center justify-between gap-2 py-2 text-xs font-semibold sm:text-sm">
            <div className="flex items-center gap-2 font-medium">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                {settings?.website_settings?.announcementBarText ||
                  '24/7 Emergency Mobile Tyre Callouts & Home Fitting Across Milford Haven & Pembrokeshire'}
              </span>
            </div>
            <div className="hidden items-center gap-4 md:flex">
              {settings?.email && (
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{settings.email}</span>
                </a>
              )}
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-charcoal/15 px-2.5 py-0.5 font-bold text-brand-charcoal transition hover:bg-brand-charcoal/25"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp Us</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-charcoal/95 shadow-lg shadow-black/20 backdrop-blur-xl">
        <div className="container-site flex h-20 items-center justify-between gap-4">
          <Link to="/" aria-label="Mr G's Mobile Tyres LTD Home">
            <BrandLogo dark />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main Navigation" className="hidden items-center gap-7 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>

            {/* Services Dropdown */}
            <div className="group relative py-3">
              <NavLink
                to="/services"
                className={({ isActive }) => `inline-flex items-center gap-1 ${navLinkClass({ isActive })}`}
              >
                <span>Services</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </NavLink>
              <div className="invisible absolute left-0 top-full w-80 translate-y-2 rounded-2xl border border-white/15 bg-brand-graphite/95 p-2.5 opacity-0 shadow-card-dark backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <Link
                  to="/services"
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-red hover:bg-white/5"
                >
                  <span>All Mobile Tyre Services</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="my-1.5 border-t border-white/10" />
                {services.map((service) => (
                  <Link
                    key={service.id}
                    to={`/services/${service.slug}`}
                    className="block rounded-xl px-3.5 py-2 transition hover:bg-white/10"
                  >
                    <div className="text-sm font-semibold text-white">{service.name}</div>
                    <div className="line-clamp-1 text-[11px] text-slate-400">{service.category}</div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Areas Dropdown */}
            <div className="group relative py-3">
              <NavLink
                to="/areas"
                className={({ isActive }) => `inline-flex items-center gap-1 ${navLinkClass({ isActive })}`}
              >
                <span>Areas We Cover</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </NavLink>
              <div className="invisible absolute left-0 top-full w-72 translate-y-2 rounded-2xl border border-white/15 bg-brand-graphite/95 p-2.5 opacity-0 shadow-card-dark backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <Link
                  to="/areas"
                  className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-red hover:bg-white/5"
                >
                  <span>Coverage Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="my-1.5 border-t border-white/10" />
                {locations.map((loc) => (
                  <Link
                    key={loc.id}
                    to={`/areas/${loc.slug}`}
                    className="block rounded-xl px-3.5 py-2 transition hover:bg-white/10"
                  >
                    <div className="text-sm font-semibold text-white">{loc.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {loc.postcode_prefix ? `${loc.postcode_prefix} • ` : ''}
                      {loc.region}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <NavLink to="/gallery" className={navLinkClass}>
              Gallery
            </NavLink>
            <NavLink to="/faqs" className={navLinkClass}>
              FAQs
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Header Action Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:border-brand-red hover:bg-brand-red/15"
            >
              <Phone className="h-4 w-4 text-brand-red" />
              <span>{phoneDisplay}</span>
            </a>
            <Link to="/book" className="btn-primary py-2.5">
              <CalendarCheck className="h-4 w-4" />
              <span>Book Service</span>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={phoneHref}
              aria-label={`Call ${phoneDisplay}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red text-brand-charcoal shadow-red"
            >
              <Phone className="h-5 w-5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-brand-graphite lg:hidden">
            <div className="container-site space-y-1 py-4">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Services', to: '/services' },
                { label: 'Areas We Cover', to: '/areas' },
                { label: 'Book a Service', to: '/book' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'FAQs', to: '/faqs' },
                { label: 'Contact Us', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3.5 py-2.5 text-base font-semibold text-slate-100 hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-3">
                <a href={phoneHref} className="btn-outline-light justify-center text-xs">
                  <Phone className="h-4 w-4 text-brand-red" />
                  <span>{phoneDisplay}</span>
                </a>
                <Link to="/book" onClick={() => setMobileOpen(false)} className="btn-primary justify-center text-xs">
                  <CalendarCheck className="h-4 w-4" />
                  <span>Book Online</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-brand-charcoal pb-20 text-slate-300 md:pb-0">
        <div className="container-site py-16">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand & Registered Entity */}
            <div className="space-y-4">
              <BrandLogo dark />
              <p className="text-sm leading-relaxed text-slate-400">
                {settings?.short_description ||
                  "Mobile tyre fitting, new tyres, van fleet tyre support, and 24/7 emergency roadside tyre callouts across Milford Haven and Pembrokeshire."}
              </p>
              <div className="flex items-center gap-3 pt-1">
                {settings?.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Mr G's Mobile Tyres LTD on Facebook"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-brand-red hover:bg-brand-red"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                )}
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Message Mr G's Mobile Tyres LTD on WhatsApp"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-emerald-500 hover:bg-emerald-600"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Services Links */}
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">Our Services</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services/${service.slug}`}
                      className="text-slate-400 transition hover:text-white"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Coverage & Quick Links */}
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">Areas &amp; Info</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {locations.map((loc) => (
                  <li key={loc.id}>
                    <Link to={`/areas/${loc.slug}`} className="text-slate-400 transition hover:text-white">
                      Mobile Tyres {loc.name}
                    </Link>
                  </li>
                ))}
                <li className="border-t border-white/10 pt-2">
                  <Link to="/about" className="text-slate-400 transition hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="text-slate-400 transition hover:text-white">
                    Work Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="text-slate-400 transition hover:text-white">
                    Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="font-semibold text-brand-red transition hover:text-brand-red-light">
                    Book a Tyre Service
                  </Link>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white">Contact &amp; Base</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a href={phoneHref} className="flex items-start gap-2.5 text-white hover:text-brand-red">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                    <div>
                      <div className="font-bold">{phoneDisplay}</div>
                      <div className="text-xs text-slate-400">24/7 Emergency Callouts &amp; Bookings</div>
                    </div>
                  </a>
                </li>
                {settings?.email && (
                  <li>
                    <a
                      href={`mailto:${settings.email}`}
                      className="flex items-center gap-2.5 text-slate-300 hover:text-white"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-brand-red" />
                      <span className="break-all">{settings.email}</span>
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-2.5 text-slate-400">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                  <div>
                    <div>
                      {[settings?.address_line1, settings?.address_line2, settings?.city, settings?.postcode]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">Registered Office (Mobile Service Only)</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 md:flex-row md:items-center">
            <div className="space-y-1">
              <p>
                &copy; {new Date().getFullYear()} {settings?.legal_name || 'MR GS MOBILE TYRES LTD'}. All rights
                reserved.
              </p>
              {settings?.company_number && (
                <p>Registered in England &amp; Wales • Company Number: {settings.company_number}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
              <Link to="/cookie-policy" className="hover:text-white">
                Cookie Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
              <Link to="/admin" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Quick-Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-brand-charcoal/95 p-2.5 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={phoneHref}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white"
          >
            <Phone className="h-4 w-4 text-brand-red" />
            <span>Call 24/7</span>
          </a>
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          ) : (
            <Link
              to="/contact"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white"
            >
              <Mail className="h-4 w-4" />
              <span>Contact</span>
            </Link>
          )}
          <Link
            to="/book"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-red py-2.5 text-xs font-extrabold text-brand-charcoal shadow-red"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Book Now</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
