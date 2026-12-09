import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, Phone } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { ServiceIcon } from '../components/ServiceIcon';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { PageRecord } from '../types';

export function ServicesPage() {
  const { services, settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    api
      .getPage('services')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category)))];
  const filtered =
    selectedCategory === 'All' ? services : services.filter((s) => s.category === selectedCategory);

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Mobile Tyre Services | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/services"
        ogImage={page?.hero_image}
      />

      <PageHero
        breadcrumbs={[{ label: 'Services' }]}
        eyebrow="Mobile Tyre Solutions"
        title={page?.hero_heading || 'Professional Mobile Tyre Services'}
        subtitle={
          page?.hero_subheading ||
          'Complete doorstep, workplace, commercial fleet, and 24/7 emergency roadside tyre services across Milford Haven and Pembrokeshire.'
        }
        image={page?.hero_image || '/images/service-new-tyres.webp'}
        imageAlt={page?.hero_image_alt || "Mobile tyre services by Mr G's Mobile Tyres LTD"}
      />

      {/* Services Filter & Grid */}
      <section className="py-16">
        <div className="container-site">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <p className="max-w-2xl text-sm text-slate-600">
              {page?.content?.intro ||
                'Select any service below to explore detailed benefits, how the visit works, and service-specific FAQs.'}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    selectedCategory === cat
                      ? 'bg-brand-red text-brand-charcoal shadow-red'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service) => (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-brand-red/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-charcoal">
                  <img
                    src={service.image_url || '/images/service-mobile-fitting.webp'}
                    alt={service.image_alt || service.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-transparent to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-lg bg-brand-charcoal/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                    {service.category}
                  </span>
                  <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-red text-brand-charcoal shadow">
                      <ServiceIcon name={service.icon_name} className="h-4 w-4" />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold uppercase text-white drop-shadow">
                      {service.name}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-sm leading-relaxed text-slate-600">{service.short_description}</p>

                  {service.benefits.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
                      {service.benefits.slice(0, 3).map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex items-center gap-3 pt-2">
                    <Link
                      to={`/services/${service.slug}`}
                      className="btn-dark flex-1 justify-center py-2.5 text-xs"
                    >
                      <span>View Full Service</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="btn-primary px-4 py-2.5 text-xs"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      <span>Book</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                Not Sure Which Tyre Service You Need?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Give us a quick call or WhatsApp message and we will advise honestly based on your tyre damage or vehicle type.
              </p>
            </div>
            <a href={`tel:${settings?.phone || '+447709935346'}`} className="btn-primary shrink-0">
              <Phone className="h-4 w-4" />
              <span>Call {settings?.phone_display || '07709 935346'}</span>
            </a>
          </div>
        </div>
      </section>

      <BookingCtaBanner />
    </>
  );
}
