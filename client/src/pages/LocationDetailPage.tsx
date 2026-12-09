import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, MapPin, Navigation, Phone, Wrench } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { FaqAccordion } from '../sections/FaqAccordion';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { LocationItem } from '../types';

export function LocationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, locations, settings } = useSite();
  const [locationData, setLocationData] = useState<LocationItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    api
      .getLocation(slug)
      .then((res) => setLocationData(res.location))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="container-site py-24 text-center text-slate-500">Loading area coverage...</div>;
  }

  if (notFound || !locationData) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase text-brand-charcoal">Area Not Found</h1>
        <p className="mt-3 text-slate-600">We could not find that coverage area page.</p>
        <Link to="/areas" className="btn-primary mt-6">
          View All Areas We Cover
        </Link>
      </div>
    );
  }

  const otherLocations = locations.filter((l) => l.slug !== locationData.slug);

  return (
    <>
      <SEOHead
        title={locationData.seo_title || `Mobile Tyre Fitting ${locationData.name}`}
        description={locationData.meta_description || locationData.short_description}
        canonicalPath={`/areas/${locationData.slug}`}
        ogImage={locationData.image_url}
      />

      <PageHero
        breadcrumbs={[{ label: 'Areas We Cover', to: '/areas' }, { label: locationData.name }]}
        eyebrow={`${locationData.region}${locationData.postcode_prefix ? ` • ${locationData.postcode_prefix}` : ''}`}
        title={locationData.hero_heading}
        subtitle={locationData.hero_subheading}
        image={locationData.image_url || '/images/area-milford-haven.webp'}
        imageAlt={locationData.image_alt || `Mobile tyre fitting in ${locationData.name}`}
        actions={
          <>
            <Link to="/book" className="btn-primary px-6 py-3.5">
              <CalendarCheck className="h-5 w-5" />
              <span>Book in {locationData.name}</span>
            </Link>
            <a
              href={`tel:${settings?.phone || '+447709935346'}`}
              className="btn-outline-light px-6 py-3.5"
            >
              <Phone className="h-5 w-5 text-brand-red" />
              <span>Call {settings?.phone_display || '07709 935346'}</span>
            </a>
          </>
        }
        rightSlot={
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-brand-graphite shadow-card-dark">
            <img
              src={locationData.image_url || '/images/area-milford-haven.webp'}
              alt={locationData.image_alt || `Mobile tyre fitting in ${locationData.name}`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        }
      />

      <section className="py-16">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-8">
              <div>
                <span className="section-eyebrow">Local Service Information</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-4xl">
                  Mobile Tyre Services in {locationData.name}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600">
                  {locationData.content.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {locationData.coverage_details && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-red">
                      <MapPin className="h-4 w-4" />
                      <span>Local Coverage Details</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {locationData.coverage_details}
                    </p>
                  </div>
                )}
                {locationData.roads_covered && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-red">
                      <Navigation className="h-4 w-4" />
                      <span>Key Routes &amp; Roads</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {locationData.roads_covered}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal sm:text-3xl">
                  Services Available in {locationData.name}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {services.map((svc) => (
                    <Link
                      key={svc.id}
                      to={`/services/${svc.slug}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-red"
                    >
                      <span className="inline-flex items-center gap-2.5 font-semibold text-brand-charcoal">
                        <Wrench className="h-4 w-4 text-brand-red" />
                        <span>{svc.name}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </Link>
                  ))}
                </div>
              </div>

              {locationData.faqs.length > 0 && (
                <div>
                  <h2 className="mb-5 font-display text-2xl font-extrabold uppercase text-brand-charcoal sm:text-3xl">
                    {locationData.name} Mobile Tyre FAQs
                  </h2>
                  <FaqAccordion items={locationData.faqs} />
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                <div className="rounded-2xl border border-slate-800 bg-brand-charcoal p-6 text-white shadow-card-dark">
                  <h3 className="font-display text-2xl font-bold uppercase">
                    Need a Tyre in {locationData.name}?
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Tell us your tyre size and postcode—we will confirm availability and arrival time directly.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    <Link to="/book" className="btn-primary w-full justify-center">
                      <CalendarCheck className="h-4 w-4" />
                      <span>Book Mobile Fitting</span>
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

                {otherLocations.length > 0 && (
                  <div className="card-surface p-6">
                    <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">
                      Other Areas Covered
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {otherLocations.map((loc) => (
                        <li key={loc.id}>
                          <Link
                            to={`/areas/${loc.slug}`}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-red"
                          >
                            <span>{loc.name}</span>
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

      <BookingCtaBanner heading={`Book Mobile Tyre Fitting in ${locationData.name}`} />
    </>
  );
}
