import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, CheckCircle2, Phone, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { PageRecord } from '../types';

export function AboutPage() {
  const { settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    api
      .getPage('about')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  const content = page?.content || {};
  const storyParagraphs: string[] = content.storyParagraphs || [];
  const approachPoints: Array<{ title: string; description: string }> = content.approachPoints || [];
  const companyFacts: Array<{ label: string; value: string }> = content.companyFacts || [];

  return (
    <>
      <SEOHead
        title={page?.seo_title || "About Us | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/about"
        ogImage={page?.hero_image}
      />

      <PageHero
        breadcrumbs={[{ label: 'About Us' }]}
        eyebrow="Who We Are"
        title={page?.hero_heading || "About Mr G's Mobile Tyres LTD"}
        subtitle={
          page?.hero_subheading ||
          'A dedicated local mobile tyre fitting company based in Milford Haven, built on rapid response, honest pricing, and turning up when drivers need help most.'
        }
        image={page?.hero_image || '/images/about-technician.webp'}
        imageAlt={page?.hero_image_alt || "Mr G's Mobile Tyres LTD mobile tyre technician"}
      />

      {/* Main Story & Real HD Photography */}
      <section className="py-16 sm:py-20">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <span className="section-eyebrow">Company Background</span>
              <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                {content.storyHeading || 'Built for Local Drivers, Commuters & Commercial Fleets'}
              </h2>
              {storyParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-slate-600">
                  {para}
                </p>
              ))}
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to={page?.cta_link || '/book'} className="btn-primary">
                  <CalendarCheck className="h-4 w-4" />
                  <span>{page?.cta_text || 'Request a Mobile Tyre Service'}</span>
                </Link>
                <a href={`tel:${settings?.phone || '+447709935346'}`} className="btn-secondary">
                  <Phone className="h-4 w-4 text-brand-red" />
                  <span>Call {settings?.phone_display || '07709 935346'}</span>
                </a>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-brand-charcoal shadow-xl">
                <img
                  src={page?.hero_image || '/images/about-technician.webp'}
                  alt={page?.hero_image_alt || "Mr G's Mobile Tyres LTD mobile fitting service"}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <img
                  src="/images/service-mobile-fitting.webp"
                  alt="Doorstep mobile tyre fitting on a residential UK driveway"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl border border-slate-200 object-cover shadow-sm"
                />
                <img
                  src="/images/service-van-fleet.webp"
                  alt="Commercial van and fleet mobile tyre service"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl border border-slate-200 object-cover shadow-sm"
                />
              </div>

              {/* Verified Corporate Profile Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-brand-charcoal">
                  <Building2 className="h-4 w-4 text-brand-red" />
                  <span>Verified Company Details</span>
                </div>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {companyFacts.map((fact, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                      <dt className="text-xs font-semibold uppercase text-slate-500">{fact.label}</dt>
                      <dd className="mt-1 text-sm font-bold text-brand-charcoal">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Service Approach */}
      <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="container-site">
          <div className="max-w-2xl">
            <span className="section-eyebrow">How We Work</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
              {content.approachHeading || 'Our Approach to Customer Service'}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {approachPoints.map((pt, idx) => (
              <div key={idx} className="card-surface flex gap-4 p-6 transition hover:border-brand-red/40">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
                    {pt.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pt.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
            <h3 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
              Why Drivers Across Milford Haven &amp; Pembrokeshire Choose Us
            </h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                '100% mobile—we come to your home, workplace, or roadside',
                '24/7 emergency tyre callouts including late-night A-road incidents',
                'Fast next-day sourcing for out-of-stock tyre dimensions',
                'After-hours commercial van and fleet tyre supply & fitting',
                'Competitive local pricing praised against traditional garages',
                '100% recommended rating on Facebook by verified customers',
              ].map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <BookingCtaBanner />
    </>
  );
}
