import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Disc,
  Loader2,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import type { BookingRecord, PageRecord } from '../types';

const STEPS = [
  { id: 1, label: 'Customer', icon: User },
  { id: 2, label: 'Vehicle', icon: Car },
  { id: 3, label: 'Tyres', icon: Disc },
  { id: 4, label: 'Location', icon: MapPin },
  { id: 5, label: 'Appointment', icon: Calendar },
  { id: 6, label: 'Confirm', icon: ClipboardCheck },
];

const VEHICLE_TYPES = ['Car / Hatchback / Saloon', 'SUV / 4x4', 'Light Commercial Van', 'Commercial Fleet Vehicle', 'Other'];

const TIME_SLOTS = [
  'Urgent / Emergency Callout (ASAP)',
  'Morning (08:00 – 12:00)',
  'Afternoon (12:00 – 17:00)',
  'Evening / After-Hours (17:00 – 21:00)',
  'Late Night Emergency (21:00 – 08:00)',
  'Flexible — First Available Slot',
];

function getTodayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function BookingPage() {
  const { services, settings } = useSite();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState('');

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    vehicle_make: '',
    vehicle_model: '',
    vehicle_registration: '',
    vehicle_type: VEHICLE_TYPES[0],
    tyre_size: searchParams.get('tyreSize') || '',
    tyre_quantity: 1,
    service_id: '' as string | number,
    service_name: 'Mobile Tyre Fitting',
    additional_info: '',
    location_address: '',
    postcode: searchParams.get('postcode') || '',
    access_instructions: '',
    preferred_date: getTodayIso(),
    preferred_time: TIME_SLOTS[1],
  });

  useEffect(() => {
    api
      .getPage('booking')
      .then((res) => setPage(res.page))
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!services.length) return;
    const preselectedSlug = searchParams.get('service');
    const matched = preselectedSlug
      ? services.find((s) => s.slug === preselectedSlug)
      : services[0];
    if (matched) {
      setForm((prev) => ({
        ...prev,
        service_id: matched.id,
        service_name: matched.name,
      }));
    }
  }, [services, searchParams]);

  const updateField = (key: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const validateStep = (targetStep: number): boolean => {
    const errors: Record<string, string> = {};

    if (targetStep === 1) {
      if (form.customer_name.trim().length < 2) errors.customer_name = 'Please enter your full name.';
      if (form.customer_phone.trim().length < 7) errors.customer_phone = 'Please enter a valid UK contact number.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim())) {
        errors.customer_email = 'Please enter a valid email address.';
      }
    } else if (targetStep === 2) {
      if (!form.vehicle_make.trim()) errors.vehicle_make = 'Please enter your vehicle make (e.g. Ford, BMW).';
      if (!form.vehicle_model.trim()) errors.vehicle_model = 'Please enter your vehicle model.';
      if (form.vehicle_registration.trim().length < 2) errors.vehicle_registration = 'Please enter your vehicle registration.';
      if (!form.vehicle_type.trim()) errors.vehicle_type = 'Please choose your vehicle type.';
    } else if (targetStep === 3) {
      if (form.tyre_size.trim().length < 3) {
        errors.tyre_size = 'Please enter your tyre size (e.g. 205/55 R16) or write "Unsure - please call".';
      }
      if (!form.service_name.trim()) errors.service_name = 'Please select the required service.';
      if (Number(form.tyre_quantity) < 1 || Number(form.tyre_quantity) > 20) {
        errors.tyre_quantity = 'Select between 1 and 20 tyres.';
      }
    } else if (targetStep === 4) {
      if (form.location_address.trim().length < 4) {
        errors.location_address = 'Please enter the fitting address or roadside location.';
      }
      if (form.postcode.trim().length < 3) errors.postcode = 'Please enter your UK postcode.';
    } else if (targetStep === 5) {
      if (!form.preferred_date) errors.preferred_date = 'Please pick your preferred date.';
      if (!form.preferred_time) errors.preferred_time = 'Please choose a preferred time window.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(6, s + 1));
      window.scrollTo({ top: 160, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setApiError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    setApiError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        service_id: form.service_id ? Number(form.service_id) : null,
        tyre_quantity: Number(form.tyre_quantity),
      };
      const res = await api.createBooking(payload);
      setConfirmedBooking(res.booking);
      setConfirmationMessage(res.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError) {
        setApiError(err.message);
        if (err.details?.length) {
          const map: Record<string, string> = {};
          err.details.forEach((d) => {
            map[d.field] = d.message;
          });
          setFieldErrors(map);
        }
      } else {
        setApiError('Unable to submit booking request. Please try again or call 07709 935346.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = Math.round((step / STEPS.length) * 100);

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Book a Mobile Tyre Service | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/book"
      />

      <PageHero
        breadcrumbs={[{ label: 'Book a Service' }]}
        eyebrow="6-Step Mobile Booking Request"
        title={page?.hero_heading || 'Book Your Mobile Tyre Service'}
        subtitle={
          page?.hero_subheading ||
          'Complete the 6 quick steps below to submit your booking request. We will contact you directly to confirm stock, pricing, and exact fitting time.'
        }
        image={page?.hero_image || '/images/hero-mobile-tyre.webp'}
        rightSlot={
          <div className="glass-dark rounded-2xl p-5 text-sm text-white shadow-card-dark">
            <div className="flex items-center gap-2 font-bold text-brand-red-light">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>Roadside Emergency Right Now?</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {page?.content?.emergencyBanner ||
                'For immediate 24/7 roadside assistance, call us directly rather than waiting for an online reply.'}
            </p>
            <a
              href={`tel:${settings?.phone || '+447709935346'}`}
              className="btn-primary mt-4 w-full justify-center py-2.5 text-sm"
            >
              <Phone className="h-4 w-4" />
              <span>Call {settings?.phone_display || '07709 935346'}</span>
            </a>
          </div>
        }
      />

      <section className="bg-slate-50 py-12 sm:py-16">
        <div className="container-site max-w-4xl">
          {confirmedBooking ? (
            <div className="card-surface overflow-hidden">
              <div className="bg-emerald-700 p-8 text-center text-white">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-200" />
                <h2 className="mt-3 font-display text-3xl font-extrabold uppercase sm:text-4xl">
                  Booking Request Received
                </h2>
                <p className="mt-2 text-sm text-emerald-100">
                  Reference Number:{' '}
                  <span className="rounded-lg bg-white/15 px-3 py-1 font-mono text-base font-bold text-white">
                    {confirmedBooking.reference}
                  </span>
                </p>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                  <strong>Important — Pending Confirmation:</strong>{' '}
                  {confirmationMessage ||
                    settings?.website_settings?.bookingNotice ||
                    "Your appointment is NOT yet confirmed. Mr G's Mobile Tyres LTD will review your tyre size and contact you directly to confirm stock, quote, and arrival time."}
                </div>

                <div className="grid gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer &amp; Vehicle</h3>
                    <p className="mt-2 font-bold text-brand-charcoal">{confirmedBooking.customer_name}</p>
                    <p className="text-slate-600">{confirmedBooking.customer_phone} • {confirmedBooking.customer_email}</p>
                    <p className="mt-2 text-slate-700">
                      {confirmedBooking.vehicle_make} {confirmedBooking.vehicle_model} (
                      <strong>{confirmedBooking.vehicle_registration}</strong>) — {confirmedBooking.vehicle_type}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Service &amp; Slot Request</h3>
                    <p className="mt-2 font-bold text-brand-charcoal">{confirmedBooking.service_name}</p>
                    <p className="text-slate-600">
                      Tyre Size: <strong>{confirmedBooking.tyre_size}</strong> (Qty: {confirmedBooking.tyre_quantity})
                    </p>
                    <p className="mt-2 text-slate-700">
                      {confirmedBooking.location_address}, {confirmedBooking.postcode}
                    </p>
                    <p className="mt-1 text-slate-700">
                      Preferred: <strong>{confirmedBooking.preferred_date}</strong> ({confirmedBooking.preferred_time})
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                  <Link to="/" className="btn-secondary">
                    Return to Homepage
                  </Link>
                  <a href={`tel:${settings?.phone || '+447709935346'}`} className="btn-primary">
                    <Phone className="h-4 w-4" />
                    <span>Need Urgent Dispatch? Call {settings?.phone_display || '07709 935346'}</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-surface overflow-hidden">
              {/* Progress Bar & Stepper Header */}
              <div className="border-b border-slate-200 bg-white px-4 py-5 sm:px-8">
                <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                  <span>Step {step} of {STEPS.length}</span>
                  <span className="text-brand-red">{progressPercent}% Complete</span>
                </div>
                <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-red transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {STEPS.map((s) => {
                    const Icon = s.icon;
                    const active = step === s.id;
                    const completed = step > s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (s.id < step) setStep(s.id);
                        }}
                        className={`flex flex-col items-center rounded-xl p-2.5 text-center transition ${
                          active
                            ? 'bg-brand-red text-brand-charcoal shadow-red'
                            : completed
                            ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'cursor-default bg-slate-100 text-slate-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="mt-1 text-[11px] font-bold">
                          {s.id}. {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                {apiError && (
                  <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                    {apiError}
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 1: Your Contact Details
                      </h2>
                      <p className="text-sm text-slate-600">
                        We will use these details to confirm tyre stock, pricing, and your fitting arrival window.
                      </p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label htmlFor="customer_name" className="label-field">Full Name *</label>
                        <input
                          id="customer_name"
                          type="text"
                          value={form.customer_name}
                          onChange={(e) => updateField('customer_name', e.target.value)}
                          placeholder="e.g. Alex Morgan"
                          className="input-field"
                        />
                        {fieldErrors.customer_name && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.customer_name}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="customer_phone" className="label-field">Phone Number *</label>
                        <input
                          id="customer_phone"
                          type="tel"
                          value={form.customer_phone}
                          onChange={(e) => updateField('customer_phone', e.target.value)}
                          placeholder="e.g. 07700 900123"
                          className="input-field"
                        />
                        {fieldErrors.customer_phone && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.customer_phone}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="customer_email" className="label-field">Email Address *</label>
                        <input
                          id="customer_email"
                          type="email"
                          value={form.customer_email}
                          onChange={(e) => updateField('customer_email', e.target.value)}
                          placeholder="e.g. alex@example.co.uk"
                          className="input-field"
                        />
                        {fieldErrors.customer_email && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.customer_email}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 2: Vehicle Details
                      </h2>
                      <p className="text-sm text-slate-600">
                        Helps our technician bring the right jacking equipment and verify vehicle load rating.
                      </p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="vehicle_make" className="label-field">Vehicle Make *</label>
                        <input
                          id="vehicle_make"
                          type="text"
                          value={form.vehicle_make}
                          onChange={(e) => updateField('vehicle_make', e.target.value)}
                          placeholder="e.g. Volkswagen, Ford, BMW"
                          className="input-field"
                        />
                        {fieldErrors.vehicle_make && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.vehicle_make}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="vehicle_model" className="label-field">Vehicle Model *</label>
                        <input
                          id="vehicle_model"
                          type="text"
                          value={form.vehicle_model}
                          onChange={(e) => updateField('vehicle_model', e.target.value)}
                          placeholder="e.g. Golf, Transit Custom, X3"
                          className="input-field"
                        />
                        {fieldErrors.vehicle_model && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.vehicle_model}</p>
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="vehicle_registration" className="label-field">Vehicle Registration *</label>
                        <input
                          id="vehicle_registration"
                          type="text"
                          value={form.vehicle_registration}
                          onChange={(e) => updateField('vehicle_registration', e.target.value.toUpperCase())}
                          placeholder="e.g. CY21 ABC"
                          className="input-field max-w-xs font-mono font-bold uppercase tracking-wider"
                        />
                        {fieldErrors.vehicle_registration && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.vehicle_registration}</p>
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <span className="label-field">Vehicle Type *</span>
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          {VEHICLE_TYPES.map((vt) => (
                            <button
                              key={vt}
                              type="button"
                              onClick={() => updateField('vehicle_type', vt)}
                              className={`rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition ${
                                form.vehicle_type === vt
                                  ? 'border-brand-red bg-brand-red/10 text-brand-red'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                              }`}
                            >
                              {vt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 3: Tyre &amp; Service Information
                      </h2>
                      <p className="text-sm text-slate-600">
                        Check the rubber sidewall of your tyre (e.g. <strong>205/55 R16 91V</strong>). If unsure, type &ldquo;Unsure&rdquo; and we will help.
                      </p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="service_select" className="label-field">Required Service *</label>
                        <select
                          id="service_select"
                          value={form.service_id || ''}
                          onChange={(e) => {
                            const id = Number(e.target.value);
                            const found = services.find((s) => s.id === id);
                            if (found) {
                              updateField('service_id', found.id);
                              updateField('service_name', found.name);
                            }
                          }}
                          className="input-field"
                        >
                          {services.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="tyre_quantity" className="label-field">Number of Tyres *</label>
                        <select
                          id="tyre_quantity"
                          value={form.tyre_quantity}
                          onChange={(e) => updateField('tyre_quantity', Number(e.target.value))}
                          className="input-field"
                        >
                          {[1, 2, 3, 4, 5, 6, 8].map((qty) => (
                            <option key={qty} value={qty}>
                              {qty} {qty === 1 ? 'Tyre' : 'Tyres'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="tyre_size" className="label-field">Tyre Size (from sidewall) *</label>
                        <input
                          id="tyre_size"
                          type="text"
                          value={form.tyre_size}
                          onChange={(e) => updateField('tyre_size', e.target.value)}
                          placeholder="e.g. 205/55 R16 91V or 215/65 R16C"
                          className="input-field font-mono"
                        />
                        {fieldErrors.tyre_size && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.tyre_size}</p>
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="additional_info" className="label-field">
                          Additional Information (Budget preference, locking wheel nut key, puncture position)
                        </label>
                        <textarea
                          id="additional_info"
                          rows={3}
                          value={form.additional_info}
                          onChange={(e) => updateField('additional_info', e.target.value)}
                          placeholder="e.g. Front passenger tyre flat on driveway, budget or mid-range tyre preferred, locking wheel nut key available..."
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 4: Fitting Location
                      </h2>
                      <p className="text-sm text-slate-600">
                        Tell us where your vehicle is parked (home driveway, workplace, commercial yard, or safe roadside).
                      </p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="location_address" className="label-field">
                          Address or Roadside Location *
                        </label>
                        <input
                          id="location_address"
                          type="text"
                          value={form.location_address}
                          onChange={(e) => updateField('location_address', e.target.value)}
                          placeholder="e.g. 14 Charles Street, Milford Haven"
                          className="input-field"
                        />
                        {fieldErrors.location_address && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.location_address}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="postcode" className="label-field">Postcode *</label>
                        <input
                          id="postcode"
                          type="text"
                          value={form.postcode}
                          onChange={(e) => updateField('postcode', e.target.value.toUpperCase())}
                          placeholder="e.g. SA73 3SF"
                          className="input-field font-mono font-bold uppercase"
                        />
                        {fieldErrors.postcode && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.postcode}</p>
                        )}
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="access_instructions" className="label-field">
                          Parking &amp; Access Instructions (Optional)
                        </label>
                        <textarea
                          id="access_instructions"
                          rows={3}
                          value={form.access_instructions}
                          onChange={(e) => updateField('access_instructions', e.target.value)}
                          placeholder="e.g. Parked in rear yard gate B, narrow residential lane, or keys at reception..."
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 5: Preferred Appointment Window
                      </h2>
                      <p className="text-sm text-slate-600">
                        Choose when you would ideally like us to attend. We will contact you directly to confirm exact availability.
                      </p>
                    </div>
                    <div className="space-y-5">
                      <div>
                        <label htmlFor="preferred_date" className="label-field">Preferred Date *</label>
                        <input
                          id="preferred_date"
                          type="date"
                          min={getTodayIso()}
                          value={form.preferred_date}
                          onChange={(e) => updateField('preferred_date', e.target.value)}
                          className="input-field max-w-xs"
                        />
                        {fieldErrors.preferred_date && (
                          <p className="mt-1 text-xs text-brand-red">{fieldErrors.preferred_date}</p>
                        )}
                      </div>
                      <div>
                        <span className="label-field">Preferred Time Slot *</span>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {TIME_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => updateField('preferred_time', slot)}
                              className={`rounded-xl border px-4 py-3 text-left text-xs font-bold transition ${
                                form.preferred_time === slot
                                  ? 'border-brand-red bg-brand-red/10 text-brand-red'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                        Step 6: Review &amp; Submit Request
                      </h2>
                      <p className="text-sm text-slate-600">
                        Please verify all information below before submitting your booking request.
                      </p>
                    </div>

                    <div className="grid gap-4 text-sm sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-red">Customer</h3>
                          <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-slate-600 underline">
                            Edit
                          </button>
                        </div>
                        <p className="mt-2 font-bold text-brand-charcoal">{form.customer_name}</p>
                        <p className="text-slate-600">{form.customer_phone}</p>
                        <p className="text-slate-600">{form.customer_email}</p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-red">Vehicle</h3>
                          <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-slate-600 underline">
                            Edit
                          </button>
                        </div>
                        <p className="mt-2 font-bold text-brand-charcoal">
                          {form.vehicle_make} {form.vehicle_model}
                        </p>
                        <p className="text-slate-600">Reg: {form.vehicle_registration}</p>
                        <p className="text-slate-600">{form.vehicle_type}</p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-red">Tyres &amp; Service</h3>
                          <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-slate-600 underline">
                            Edit
                          </button>
                        </div>
                        <p className="mt-2 font-bold text-brand-charcoal">{form.service_name}</p>
                        <p className="text-slate-600">
                          Size: <strong>{form.tyre_size}</strong> • Quantity: <strong>{form.tyre_quantity}</strong>
                        </p>
                        {form.additional_info && (
                          <p className="mt-1 text-xs text-slate-600">Notes: {form.additional_info}</p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-red">Location &amp; Preferred Slot</h3>
                          <button type="button" onClick={() => setStep(4)} className="text-xs font-semibold text-slate-600 underline">
                            Edit
                          </button>
                        </div>
                        <p className="mt-2 font-bold text-brand-charcoal">
                          {form.location_address}, {form.postcode}
                        </p>
                        {form.access_instructions && (
                          <p className="text-xs text-slate-600">Access: {form.access_instructions}</p>
                        )}
                        <p className="mt-2 text-slate-700">
                          {form.preferred_date} — <strong>{form.preferred_time}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                      <strong>Please Note:</strong>{' '}
                      {settings?.website_settings?.bookingNotice ||
                        "Submitting this form requests a mobile tyre appointment—it is not automatically confirmed until Mr G's Mobile Tyres LTD verifies tyre availability and contacts you directly."}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
                  {step > 1 ? (
                    <button type="button" onClick={handleBack} className="btn-secondary">
                      <ArrowLeft className="h-4 w-4" />
                      <span>Previous Step</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 6 ? (
                    <button type="button" onClick={handleNext} className="btn-primary">
                      <span>Continue</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-primary px-7"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting Request...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Confirm &amp; Submit Booking Request</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
