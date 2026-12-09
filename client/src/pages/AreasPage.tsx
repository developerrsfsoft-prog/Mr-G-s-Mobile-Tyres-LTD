import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, MapPin, Navigation, Phone } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { PageRecord } from '../types';

export function AreasPage() {
  const { locations, settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    api
      .getPage('areas')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Areas We Cover | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/areas"
        ogImage={page?.hero_image}
      />

      <PageHero
        breadcrumbs={[{ label: 'Areas We Cover' }]}
        eyebrow="Verified Service Coverage"
        title={page?.hero_heading || 'Areas We Cover Across Milford Haven & Pembrokeshire'}
        subtitle={
          page?.hero_subheading ||
          'Dispatched directly from Hubberston, Milford Haven (SA73 3SF) to homes, workplaces, commercial yards, and roadsides across Pembrokeshire.'
        }
        image={page?.hero_image || '/images/area-milford-haven.webp'}
        imageAlt={page?.hero_image_alt || 'Milford Haven & Pembrokeshire coastal coverage'}
      />

      <section className="py-16">
        <div className="container-site">
          <div className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-red">
                  <Navigation className="h-4 w-4" />
                  <span>Transparent Local Coverage</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {page?.content?.coverageNote || settings?.service_areas_summary}
                </p>
              </div>
              <a
                href={`tel:${settings?.phone || '+447709935346'}`}
                className="btn-primary shrink-0"
              >
                <Phone className="h-4 w-4" />
                <span>Check Postcode: {settings?.phone_display || '07709 935346'}</span>
              </a>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {locations.map((loc) => (
              <article
                key={loc.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-brand-red/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-charcoal">
                  <img
                    src={loc.image_url || '/images/area-milford-haven.webp'}
                    alt={loc.image_alt || `Mobile tyre fitting in ${loc.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-transparent to-transparent" />
                  {loc.is_primary_base && (
                    <span className="absolute left-3.5 top-3.5 rounded-lg bg-brand-red px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-charcoal">
                      Registered Operating Base
                    </span>
                  )}
                  <div className="absolute bottom-3.5 left-3.5">
                    <h2 className="font-display text-2xl font-extrabold uppercase text-white drop-shadow">
                      {loc.name}
                    </h2>
                    <p className="text-xs text-slate-200">
                      {loc.region} {loc.postcode_prefix ? `• ${loc.postcode_prefix}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-red">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{loc.postcode_prefix || loc.region}</span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{loc.short_description}</p>
                  {loc.roads_covered && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                      <strong className="text-brand-charcoal">Routes: </strong>
                      {loc.roads_covered}
                    </p>
                  )}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <Link
                      to={`/areas/${loc.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-charcoal group-hover:text-brand-red"
                    >
                      <span>View Local Page</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      to="/book"
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-red/15 px-3 py-1.5 text-xs font-bold uppercase text-brand-charcoal transition hover:bg-brand-red"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      <span>Book</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <BookingCtaBanner />
    </>
  );
}
