import { Link } from 'react-router-dom';
import { CalendarCheck, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';

interface BookingCtaBannerProps {
  heading?: string;
  text?: string;
  ctaText?: string;
}

export function BookingCtaBanner({
  heading = 'Need Mobile Tyre Fitting at Your Door or Roadside?',
  text = "Submit a booking request online in under two minutes or call Mr G's Mobile Tyres LTD directly for 24/7 emergency tyre assistance across Milford Haven and Pembrokeshire.",
  ctaText = 'Book a Tyre Service',
}: BookingCtaBannerProps) {
  const { settings } = useSite();
  const phoneHref = `tel:${settings?.phone || '+447709935346'}`;
  const phoneDisplay = settings?.phone_display || '07709 935346';
  const whatsappHref = settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : '';

  return (
    <section className="relative overflow-hidden bg-brand-charcoal py-20 text-white">
      <img
        src="/images/service-emergency-roadside.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, rgba(11,13,18,0.95) 0%, rgba(14,16,21,0.84) 55%, rgba(180,130,0,0.35) 100%)',
        }}
      />

      <div className="container-site relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-red/50 bg-brand-red/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-red-light backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-brand-red animate-pulse" />
            <span>24/7 Mobile Response • Milford Haven &amp; Pembrokeshire</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-200">{text}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/book" className="btn-primary px-6 py-4 text-base">
            <CalendarCheck className="h-5 w-5" />
            <span>{ctaText}</span>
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
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
