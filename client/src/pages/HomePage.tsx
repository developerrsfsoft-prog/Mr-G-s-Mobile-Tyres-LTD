import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Facebook,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { ServiceIcon } from '../components/ServiceIcon';
import { FaqAccordion } from '../sections/FaqAccordion';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { FaqItem, PageRecord, TestimonialItem } from '../types';

export function HomePage() {
  const { settings, services, locations } = useSite();
  const navigate = useNavigate();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  // Quick-Booking Dispatch Widget state
  const [quickService, setQuickService] = useState('mobile-tyre-fitting');
  const [quickTyreSize, setQuickTyreSize] = useState('');
  const [quickPostcode, setQuickPostcode] = useState('');
  const [heroVideoError, setHeroVideoError] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.play().catch(() => {});
  }, []);

  useEffect(() => {
    Promise.all([
      api.getPage('home').catch(() => null),
      api.getTestimonials(false).catch(() => ({ testimonials: [] })),
      api.getFaqs({ featured: true }).catch(() => ({ faqs: [] })),
    ]).then(([pageRes, testRes, faqRes]) => {
      if (pageRes?.page) setPage(pageRes.page);
      setTestimonials(testRes.testimonials || []);
      setFaqs(faqRes.faqs || []);
    });
  }, []);

  const handleQuickStart = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (quickService) qs.set('service', quickService);
    if (quickTyreSize.trim()) qs.set('tyreSize', quickTyreSize.trim().toUpperCase());
    if (quickPostcode.trim()) qs.set('postcode', quickPostcode.trim().toUpperCase());
    navigate(`/book?${qs.toString()}`);
  };

  const phoneHref = `tel:${settings?.phone || '+447709935346'}`;
  const phoneDisplay = settings?.phone_display || '07709 935346';
  const whatsappHref = settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : '';

  const content = page?.content || {};
  const whyChooseItems: Array<{ title: string; description: string }> = content.whyChooseItems || [];
  const howItWorksSteps: Array<{ step: string; title: string; description: string }> = content.howItWorksSteps || [];

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Mr G's Mobile Tyres LTD | 24/7 Mobile Tyre Fitting Milford Haven & Pembrokeshire"}
        description={page?.meta_description}
        canonicalPath="/"
        ogImage={page?.hero_image}
      />

      {/* 1. FULL-BLEED CINEMATIC LOOPING VIDEO HERO */}
      <section className="relative overflow-hidden bg-brand-charcoal text-white">
        {!heroVideoError && (
          <video
            ref={heroVideoRef}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            src="/videos/hero-section-video.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onLoadedData={(e) => {
              e.currentTarget.muted = true;
              e.currentTarget.play().catch(() => {});
            }}
            onError={() => setHeroVideoError(true)}
          />
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(10,12,17,0.52) 0%, rgba(10,12,17,0.25) 48%, rgba(10,12,17,0.10) 100%)',
          }}
        />

        <div className="container-site relative pb-24 pt-16 sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-brand-charcoal/70 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-100 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-brand-red animate-pulse" />
                <span>{content.badge || '24/7 Mobile Tyre Specialist • Milford Haven & Pembrokeshire'}</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-tight text-white drop-shadow sm:text-6xl lg:text-[4.2rem]">
                {page?.hero_heading || '24/7 Mobile Tyre Fitting Straight to Your Door or Roadside'}
              </h1>

              <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] sm:text-lg">
                {page?.hero_subheading ||
                  "Mr G's Mobile Tyres LTD brings fast, reliable mobile tyre fitting, new tyre supply, commercial fleet support, and round-the-clock emergency roadside tyre assistance across Milford Haven and Pembrokeshire."}
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to={page?.cta_link || '/book'} className="btn-primary px-7 py-4 text-base">
                  <CalendarCheck className="h-5 w-5" />
                  <span>{page?.cta_text || 'Book a Tyre Service'}</span>
                </Link>
                <a href={phoneHref} className="btn-outline-light px-6 py-4 text-base">
                  <Phone className="h-5 w-5 text-brand-red" />
                  <span>Call {phoneDisplay}</span>
                </a>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-600/90 px-5 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-600"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Glassmorphic Quick-Booking Dispatch Card */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleQuickStart}
                className="glass-dark rounded-2xl p-6 shadow-card-dark sm:p-7"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-red">
                      Fast Request Dispatch
                    </span>
                    <h2 className="mt-0.5 font-display text-2xl font-extrabold uppercase text-white">
                      Request a Mobile Fitting
                    </h2>
                  </div>
                  <span className="rounded-lg bg-brand-red px-2.5 py-1 text-xs font-extrabold text-brand-charcoal">
                    24/7
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="quick_service" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Required Service
                    </label>
                    <select
                      id="quick_service"
                      value={quickService}
                      onChange={(e) => setQuickService(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-brand-graphite/90 px-3.5 py-3 text-sm font-medium text-white focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30"
                    >
                      {services.length > 0 ? (
                        services.map((s) => (
                          <option key={s.id} value={s.slug}>
                            {s.name}
                          </option>
                        ))
                      ) : (
                        <option value="mobile-tyre-fitting">Mobile Tyre Fitting</option>
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="quick_tyre" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Tyre Size
                      </label>
                      <input
                        id="quick_tyre"
                        type="text"
                        value={quickTyreSize}
                        onChange={(e) => setQuickTyreSize(e.target.value)}
                        placeholder="e.g. 205/55 R16"
                        className="w-full rounded-xl border border-white/15 bg-brand-graphite/90 px-3.5 py-3 text-sm text-white placeholder-slate-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30"
                      />
                    </div>
                    <div>
                      <label htmlFor="quick_postcode" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Postcode
                      </label>
                      <input
                        id="quick_postcode"
                        type="text"
                        value={quickPostcode}
                        onChange={(e) => setQuickPostcode(e.target.value)}
                        placeholder="e.g. SA73 3SF"
                        className="w-full rounded-xl border border-white/15 bg-brand-graphite/90 px-3.5 py-3 text-sm uppercase text-white placeholder-slate-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary w-full justify-center py-3.5 text-sm">
                    <span>Continue to Booking Steps</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <p className="text-center text-[11px] text-slate-300">
                    Stranded right now? Call{' '}
                    <a href={phoneHref} className="font-bold text-white underline hover:text-brand-red-light">
                      {phoneDisplay}
                    </a>{' '}
                    for immediate roadside dispatch.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING TRUST METRICS RIBBON */}
      <section className="relative z-10 -mt-12 pb-8">
        <div className="container-site">
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
            {[
              {
                icon: Clock,
                title: '24/7 Emergency Callouts',
                subtitle: 'Late-night & after-hours response',
              },
              {
                icon: Star,
                title: '100% Recommended',
                subtitle: 'Verified Facebook customer reviews',
              },
              {
                icon: MapPin,
                title: 'Milford Haven Based',
                subtitle: 'Serving SA73 & Pembrokeshire routes',
              },
              {
                icon: Truck,
                title: 'Home, Work & Fleet',
                subtitle: 'Cars, 4x4s & commercial C-rated vans',
              },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
                  <item.icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold uppercase leading-tight text-brand-charcoal">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500">{item.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL SPLIT BUSINESS INTRODUCTION */}
      <section className="py-14 sm:py-20">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-brand-charcoal shadow-xl">
                <img
                  src="/images/about-technician.webp"
                  alt="Mobile tyre technician beside equipped mobile fitting van on a UK residential street"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 sm:mt-0 sm:bg-white/95 sm:shadow-lg sm:backdrop-blur-md">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-brand-red">
                    Registered UK Limited Company
                  </div>
                  <div className="text-sm font-bold text-brand-charcoal">
                    {settings?.legal_name || 'MR GS MOBILE TYRES LTD'} • Co. No. {settings?.company_number || '17252325'}
                  </div>
                </div>
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-4">
              <span className="section-eyebrow">Local Mobile Tyre Specialists</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-tight text-brand-charcoal sm:text-5xl">
                {content.introTitle || 'Reliable Mobile Tyre Fitting Without the Garage Hassle'}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                {content.introText || settings?.short_description}
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  'Fully equipped mobile fitting van comes to your door',
                  'Next-day tyre sourcing for uncommon sizes',
                  'Competitive local pricing vs fixed garages',
                  'After-hours commercial van & fleet support',
                ].map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/about" className="btn-dark">
                  <span>About Mr G&apos;s Mobile Tyres</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/book" className="btn-secondary">
                  <CalendarCheck className="h-4 w-4 text-brand-red" />
                  <span>Book a Visit</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR SERVICES SECTION */}
      <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="section-eyebrow">What We Do</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                Our Mobile Tyre Services
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Complete mobile tyre fitting, puncture inspections, new tyre supply, and 24/7 roadside assistance delivered straight to your vehicle.
              </p>
            </div>
            <Link to="/services" className="btn-secondary self-start md:self-auto">
              <span>Explore All {services.length} Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((service) => (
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
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-red text-brand-charcoal shadow">
                      <ServiceIcon name={service.icon_name} className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-2xl font-extrabold uppercase text-white drop-shadow">
                      {service.name}
                    </h3>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="flex-1 text-sm leading-relaxed text-slate-600">
                    {service.short_description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-charcoal transition group-hover:text-brand-red"
                    >
                      <span>View Service Details</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      to={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="rounded-lg bg-brand-red/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-charcoal transition hover:bg-brand-red"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE MR G'S MOBILE TYRES (DARK AUTOMOTIVE EDITORIAL BAND) */}
      <section className="relative overflow-hidden bg-brand-charcoal py-16 text-white sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              'radial-gradient(circle at 15% 20%, rgba(245,184,0,0.38), transparent 45%), radial-gradient(circle at 85% 80%, rgba(245,184,0,0.25), transparent 45%)',
          }}
        />
        <div className="container-site relative">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="section-eyebrow">Why Local Drivers Trust Us</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-white sm:text-5xl">
                Why Choose Mr G&apos;s Mobile Tyres LTD
              </h2>
              <p className="mt-3 max-w-2xl text-slate-300">
                Direct technician communication, fair local rates, and genuine round-the-clock dependability across Milford Haven and Pembrokeshire.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-3">
                <img
                  src="/images/service-new-tyres.webp"
                  alt="New deep-tread tyres and alloy wheel stock"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl border border-white/15 object-cover"
                />
                <img
                  src="/images/service-tyre-replacement.webp"
                  alt="Precision mobile tyre mounting machine inside van"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-xl border border-white/15 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyChooseItems.map((item, idx) => (
              <div
                key={idx}
                className="group rounded-2xl border border-white/10 bg-brand-graphite/90 p-6 transition hover:border-brand-red/60 hover:bg-brand-graphite"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-red/15 text-brand-red transition group-hover:bg-brand-red group-hover:text-brand-charcoal">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-white/15">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW OUR MOBILE TYRE SERVICE WORKS (CONNECTED TIMELINE) */}
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">Simple 4-Step Process</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
              How Our Mobile Tyre Service Works
            </h2>
            <p className="mt-2 text-slate-600">
              From your first call or online request to driving away safely—no queues, no garage waiting rooms.
            </p>
          </div>

          <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="pointer-events-none absolute left-10 right-10 top-10 hidden h-0.5 bg-gradient-to-r from-brand-red/30 via-brand-red to-brand-red/30 lg:block" />
            {howItWorksSteps.map((step, idx) => (
              <div key={idx} className="card-surface relative p-6 transition hover:-translate-y-1">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red font-display text-2xl font-extrabold text-brand-charcoal shadow-red">
                  {step.step || `0${idx + 1}`}
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-brand-charcoal">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. VEHICLE & TYRE SIDEWALL GUIDE */}
      <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="section-eyebrow">Vehicles &amp; Sizing Guide</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                Cars, SUVs, 4x4s &amp; Commercial Vans Covered
              </h2>
              <p className="mt-3 text-slate-600">
                Whether you drive a family hatchback, prestige alloy saloon, rural 4x4, or manage commercial vans needing out-of-hours tyre fitting, we supply the correct load and speed rating every time.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Car, title: 'Passenger Cars & Alloys', text: 'Hatchbacks, saloons, estates, and diamond-cut alloy wheels.' },
                  { icon: Truck, title: 'SUVs, 4x4s & Pickups', text: 'Extra Load (XL), touring, and all-terrain tyres.' },
                  { icon: Wrench, title: 'Commercial Van & Fleet', text: 'Heavy-duty C-rated tyres with after-hours yard fitting.' },
                  { icon: ShieldCheck, title: 'BS AU 159 Safety Focus', text: 'Honest internal puncture inspections and accurate torque.' },
                ].map((v, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <v.icon className="h-5 w-5 text-brand-red" />
                    <h3 className="mt-2 font-sans text-sm font-bold text-brand-charcoal">{v.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{v.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-card">
                <img
                  src="/images/service-car-tyres.webp"
                  alt="Modern SUV diamond-cut alloy wheel and fresh deep-tread car tyre on a Welsh town street"
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-brand-charcoal p-6 text-white shadow-card-dark">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-brand-red">
                      Quick Sidewall Guide
                    </span>
                    <h3 className="font-display text-2xl font-bold uppercase">
                      How to Read Your Tyre Size
                    </h3>
                  </div>
                  <div className="font-display text-3xl font-extrabold tracking-wider text-white">
                    <span className="text-brand-red">205</span>/<span className="text-amber-400">55</span> R
                    <span className="text-sky-400">16</span> <span className="text-emerald-400">91V</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="rounded-lg bg-white/5 p-2.5">
                    <div className="font-bold text-brand-red">205</div>
                    <div className="text-slate-400">Width (mm)</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2.5">
                    <div className="font-bold text-amber-400">55</div>
                    <div className="text-slate-400">Profile (%)</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2.5">
                    <div className="font-bold text-sky-400">R16</div>
                    <div className="text-slate-400">Rim (inches)</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2.5">
                    <div className="font-bold text-emerald-400">91V</div>
                    <div className="text-slate-400">Load &amp; Speed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PHOTOGRAPHIC SERVICE COVERAGE SECTION */}
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="section-eyebrow">Local West Wales Coverage</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                Areas We Cover
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                {settings?.service_areas_summary ||
                  'Dispatched from Hubberston, Milford Haven (SA73 3SF) across Milford Haven and Pembrokeshire.'}
              </p>
            </div>
            <Link to="/areas" className="btn-secondary self-start md:self-auto">
              <span>View Coverage Overview</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {locations.map((loc) => (
              <article
                key={loc.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:border-brand-red/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-charcoal">
                  <img
                    src={loc.image_url || '/images/area-milford-haven.webp'}
                    alt={loc.image_alt || `Mobile tyre fitting in ${loc.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-transparent to-transparent" />
                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-brand-charcoal/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      <MapPin className="h-3 w-3 text-brand-red" />
                      <span>{loc.postcode_prefix || loc.region}</span>
                    </span>
                    {loc.is_primary_base && (
                      <span className="rounded-lg bg-brand-red px-2.5 py-1 text-[11px] font-extrabold uppercase text-brand-charcoal">
                        Primary Base
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3.5 left-3.5">
                    <h3 className="font-display text-2xl font-extrabold uppercase text-white drop-shadow">
                      {loc.name}
                    </h3>
                    <p className="text-xs text-slate-200">{loc.region}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="flex-1 text-sm leading-relaxed text-slate-600">{loc.short_description}</p>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      to={`/areas/${loc.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-charcoal group-hover:text-brand-red"
                    >
                      <span>View Local Coverage</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. VERIFIED CUSTOMER TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24">
          <div className="container-site">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="section-eyebrow">Verified Customer Feedback</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                  What Our Customers Say
                </h2>
                <p className="mt-2 text-slate-600">
                  Genuine public reviews from verified customers on Mr G&apos;s Mobile Tyres LTD&apos;s Facebook page.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>100% Recommend on Facebook</span>
                </div>
                {settings?.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-2.5 text-xs"
                  >
                    <Facebook className="h-4 w-4 text-blue-600" />
                    <span>View Facebook</span>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((review) => (
                <blockquote key={review.id} className="card-surface flex flex-col p-6 transition hover:border-brand-red/30">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Verified {review.source}</span>
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm italic leading-relaxed text-slate-700">
                    &ldquo;{review.review_text}&rdquo;
                  </p>
                  <footer className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-charcoal text-xs font-bold text-white">
                      {review.author_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-brand-charcoal">{review.author_name}</div>
                      {review.review_date && (
                        <div className="text-xs text-slate-500">Reviewed {review.review_date}</div>
                      )}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      {faqs.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-site">
            <div className="mx-auto max-w-3xl">
              <div className="mb-8 text-center">
                <span className="section-eyebrow">Quick Answers</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal sm:text-5xl">
                  Frequently Asked Questions
                </h2>
              </div>
              <FaqAccordion items={faqs} />
              <div className="mt-7 text-center">
                <Link to="/faqs" className="btn-secondary">
                  <span>View All FAQs</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 10. PHOTOGRAPHIC BOOKING CTA BANNER */}
      <BookingCtaBanner
        heading={content.ctaBannerHeading}
        text={content.ctaBannerText}
      />

      {/* 11. CONTACT INFORMATION STRIP */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="container-site">
          <div className="grid gap-6 md:grid-cols-3">
            <a
              href={phoneHref}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand-red hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-red text-brand-charcoal shadow-red">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone &amp; 24/7 Callout</div>
                <div className="text-lg font-bold text-brand-charcoal">{phoneDisplay}</div>
              </div>
            </a>

            <a
              href={`mailto:${settings?.email || 'mrgsmobiletyres@gmail.com'}`}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:border-brand-red hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-charcoal text-white">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Enquiries</div>
                <div className="truncate text-base font-bold text-brand-charcoal">
                  {settings?.email || 'mrgsmobiletyres@gmail.com'}
                </div>
              </div>
            </a>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-brand-red">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Registered Base (Mobile Only)</div>
                <div className="text-sm font-bold text-brand-charcoal">
                  Hubberston, Milford Haven, {settings?.postcode || 'SA73 3SF'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
