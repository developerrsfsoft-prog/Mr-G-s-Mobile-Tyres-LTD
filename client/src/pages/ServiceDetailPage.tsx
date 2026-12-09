import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { FaqAccordion } from '../sections/FaqAccordion';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { ServiceItem } from '../types';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, locations, settings } = useSite();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    api
      .getService(slug)
      .then((res) => setService(res.service))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container-site py-24 text-center text-slate-500">
        Loading service information...
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase text-brand-charcoal">Service Not Found</h1>
        <p className="mt-3 text-slate-600">The requested mobile tyre service could not be found.</p>
        <Link to="/services" className="btn-primary mt-6">
          View All Services
        </Link>
      </div>
    );
  }

  const otherServices = services.filter((s) => s.slug !== service.slug).slice(0, 4);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.short_description,
    serviceType: service.category,
    provider: {
      '@type': 'TireShop',
      name: settings?.business_name || "Mr G's Mobile Tyres LTD",
      telephone: settings?.phone || '+447709935346',
    },
    areaServed: ['Milford Haven', 'Pembrokeshire'],
  };

  return (
    <>
      <SEOHead
        title={service.seo_title || service.name}
        description={service.meta_description || service.short_description}
        canonicalPath={`/services/${service.slug}`}
        ogImage={service.image_url}
        structuredData={serviceSchema}
      />

      <PageHero
        breadcrumbs={[{ label: 'Services', to: '/services' }, { label: service.name }]}
        eyebrow={service.category}
        title={service.hero_heading}
        subtitle={service.hero_subheading}
        image={service.image_url || '/images/service-mobile-fitting.webp'}
        imageAlt={service.image_alt || service.name}
        actions={
          <>
            <Link
              to={`/book?service=${encodeURIComponent(service.slug)}`}
              className="btn-primary px-6 py-3.5 text-base"
            >
              <CalendarCheck className="h-5 w-5" />
              <span>{service.cta_text || 'Book This Service'}</span>
            </Link>
            <a
              href={`tel:${settings?.phone || '+447709935346'}`}
              className="btn-outline-light px-6 py-3.5 text-base"
            >
              <Phone className="h-5 w-5 text-brand-red" />
              <span>Call {settings?.phone_display || '07709 935346'}</span>
            </a>
          </>
        }
        rightSlot={
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-brand-graphite shadow-card-dark">
            <img
              src={service.image_url || '/images/service-mobile-fitting.webp'}
              alt={service.image_alt || service.name}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        }
      />

      {/* Main Content + Sidebar */}
      <section className="py-16">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              <div>
                <span className="section-eyebrow">Service Overview</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-4xl">
                  About Our {service.name} Service
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600">
                  {service.full_description.split('\n\n').map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {service.benefits.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                  <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal sm:text-3xl">
                    Key Benefits of {service.name}
                  </h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {service.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.process_steps.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
                    How {service.name} Works
                  </h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {service.process_steps.map((step, idx) => (
                      <div key={idx} className="card-surface p-5">
                        <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-red font-display text-lg font-extrabold text-brand-charcoal">
                          {idx + 1}
                        </div>
                        <h3 className="mt-3 font-sans text-base font-bold text-brand-charcoal">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.faqs.length > 0 && (
                <div>
                  <h2 className="mb-5 font-display text-3xl font-extrabold uppercase text-brand-charcoal">
                    Common Questions About {service.name}
                  </h2>
                  <FaqAccordion items={service.faqs} />
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                <div className="rounded-2xl border border-slate-800 bg-brand-charcoal p-6 text-white shadow-card-dark">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-red">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Direct Mobile Dispatch</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase">
                    Book {service.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Request a fitting slot online with your tyre size and postcode. We will contact you promptly to confirm stock, quote, and arrival window.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    <Link
                      to={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="btn-primary w-full justify-center"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      <span>{service.cta_text || 'Book Online'}</span>
                    </Link>
                    <a
                      href={`tel:${settings?.phone || '+447709935346'}`}
                      className="btn-outline-light w-full justify-center"
                    >
                      <Phone className="h-4 w-4 text-brand-red" />
                      <span>Call {settings?.phone_display || '07709 935346'}</span>
                    </a>
                  </div>
                </div>

                {service.vehicle_types.length > 0 && (
                  <div className="card-surface p-6">
                    <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
                      Vehicles Covered
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {service.vehicle_types.map((vt, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          {vt}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {locations.length > 0 && (
                  <div className="card-surface p-6">
                    <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
                      Areas We Serve
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {locations.map((loc) => (
                        <li key={loc.id}>
                          <Link
                            to={`/areas/${loc.slug}`}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-brand-red"
                          >
                            <span className="inline-flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-brand-red" />
                              <span>{loc.name}</span>
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {otherServices.length > 0 && (
                  <div className="card-surface p-6">
                    <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
                      Other Tyre Services
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {otherServices.map((item) => (
                        <li key={item.id}>
                          <Link
                            to={`/services/${item.slug}`}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-brand-red"
                          >
                            <span>{item.name}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <BookingCtaBanner
        heading={`Need ${service.name} Today or Next-Day?`}
        ctaText={service.cta_text || 'Book Now'}
      />
    </>
  );
}
