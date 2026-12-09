import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Facebook,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import type { PageRecord } from '../types';

export function ContactPage() {
  const { settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api
      .getPage('contact')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await api.createEnquiry(form);
      setSuccessMsg(res.message);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not send your enquiry. Please call 07709 935346 directly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const phoneHref = `tel:${settings?.phone || '+447709935346'}`;
  const phoneDisplay = settings?.phone_display || '07709 935346';
  const whatsappHref = settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : '';
  const hoursDays = settings?.opening_hours?.days || [];

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Contact Us | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/contact"
      />

      <PageHero
        breadcrumbs={[{ label: 'Contact Us' }]}
        eyebrow="Direct Technician Contact"
        title={page?.hero_heading || "Contact Mr G's Mobile Tyres LTD"}
        subtitle={
          page?.hero_subheading ||
          'Call, WhatsApp, email, or send an enquiry directly to our Milford Haven mobile tyre team.'
        }
        image={page?.hero_image || '/images/service-van-fleet.webp'}
        imageAlt={page?.hero_image_alt || "Contact Mr G's Mobile Tyres LTD"}
      />

      <section className="py-16">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="card-surface space-y-4 p-6">
                <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                  Get In Touch Directly
                </h2>

                <a
                  href={phoneHref}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-brand-red hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red text-brand-charcoal shadow-red">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">Phone &amp; 24/7 Emergency</div>
                    <div className="text-lg font-bold text-brand-charcoal">{phoneDisplay}</div>
                  </div>
                </a>

                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 transition hover:-translate-y-0.5 hover:border-emerald-500"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase text-emerald-700">WhatsApp Messaging</div>
                      <div className="text-sm font-bold text-brand-charcoal">
                        Send your tyre sidewall photo or location pin
                      </div>
                    </div>
                  </a>
                )}

                {settings?.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-brand-red"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-charcoal text-white">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold uppercase text-slate-500">Email</div>
                      <div className="truncate font-bold text-brand-charcoal">{settings.email}</div>
                    </div>
                  </a>
                )}

                {settings?.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-blue-500"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Facebook className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase text-slate-500">Official Facebook Page</div>
                      <div className="text-sm font-bold text-brand-charcoal">Mr G&apos;s Mobile Tyres LTD</div>
                    </div>
                  </a>
                )}
              </div>

              <div className="card-surface p-6">
                <div className="flex items-center gap-2 text-brand-charcoal">
                  <Clock className="h-5 w-5 text-brand-red" />
                  <h2 className="font-display text-2xl font-extrabold uppercase">Availability &amp; Hours</h2>
                </div>
                {settings?.opening_hours?.note && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{settings.opening_hours.note}</p>
                )}
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  {hoursDays.map((d) => (
                    <div key={d.day} className="flex items-center justify-between py-2">
                      <dt className="font-semibold text-brand-charcoal">{d.day}</dt>
                      <dd className="text-xs font-medium text-slate-600">{d.status}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="space-y-8 lg:col-span-7">
              <div className="card-surface p-6 sm:p-8">
                <span className="section-eyebrow">Quick Enquiry</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-brand-charcoal">
                  Send Us a Message
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Have a question about tyre availability, commercial fleet support, or postcode coverage? Send us a message below.
                </p>

                {successMsg && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {error && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact_name" className="label-field">Your Name *</label>
                      <input
                        id="contact_name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Full name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact_phone" className="label-field">Phone Number</label>
                      <input
                        id="contact_phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="e.g. 07700 900123"
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact_email" className="label-field">Email Address *</label>
                      <input
                        id="contact_email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.co.uk"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact_subject" className="label-field">Subject</label>
                      <input
                        id="contact_subject"
                        type="text"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="e.g. Tyre Quote / Fleet Enquiry"
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact_message" className="label-field">Message *</label>
                    <textarea
                      id="contact_message"
                      rows={5}
                      required
                      minLength={10}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Include your tyre size, vehicle type, and postcode if enquiring about a quote..."
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
                  </button>
                </form>
              </div>

              {settings?.show_map && settings?.map_embed_query && (
                <div className="card-surface overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-brand-charcoal">
                      <MapPin className="h-5 w-5 text-brand-red" />
                      <h2 className="font-display text-2xl font-extrabold uppercase">
                        Registered Base &amp; Coverage Area
                      </h2>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      <strong>Registered Office:</strong>{' '}
                      {[
                        settings.address_line1,
                        settings.address_line2,
                        settings.city,
                        settings.county,
                        settings.postcode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {page?.content?.registeredAddressNote ||
                        'We operate strictly as a mobile tyre fitting service and come directly to your location.'}
                    </p>
                  </div>
                  <iframe
                    title="Mr G's Mobile Tyres LTD Milford Haven Base Map"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(settings.map_embed_query)}&output=embed`}
                    className="h-72 w-full border-t border-slate-200"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
