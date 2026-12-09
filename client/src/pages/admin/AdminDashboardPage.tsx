import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Mail,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import type { DashboardOverview } from '../../types';

const STATUS_BADGE: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Contacted: 'bg-sky-100 text-sky-800',
  Confirmed: 'bg-indigo-100 text-indigo-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-800',
};

export function AdminDashboardPage() {
  const { settings } = useSite();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboardOverview()
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading live SQLite metrics...</div>;
  }

  const statCards = [
    { label: 'Total Bookings', value: data.stats.total, icon: CalendarClock, tone: 'text-brand-charcoal bg-slate-100' },
    { label: 'Pending Bookings', value: data.stats.pending, icon: Clock, tone: 'text-amber-700 bg-amber-100' },
    { label: 'Confirmed Bookings', value: data.stats.confirmed, icon: CheckCircle2, tone: 'text-indigo-700 bg-indigo-100' },
    { label: 'Completed Bookings', value: data.stats.completed, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-100' },
    { label: 'Cancelled Bookings', value: data.stats.cancelled, icon: XCircle, tone: 'text-red-700 bg-red-100' },
  ];

  const pendingConfirmations = settings?.pending_confirmations || [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Dashboard Overview
        </h2>
        <p className="text-sm text-slate-500">
          Live booking statistics, customer enquiries, and recent website activity from SQLite.
        </p>
      </div>

      {/* Booking Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{card.label}</span>
                <span className={`rounded-lg p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-4xl font-extrabold text-brand-charcoal">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Secondary Content Counts */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">Published Services</div>
          <div className="mt-1 text-2xl font-bold text-brand-charcoal">
            {data.contentCounts.services} <span className="text-xs font-normal text-slate-400">/ {data.contentCounts.totalServices} total</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">Coverage Locations</div>
          <div className="mt-1 text-2xl font-bold text-brand-charcoal">{data.contentCounts.locations}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">New Enquiries</div>
          <div className="mt-1 text-2xl font-bold text-brand-red">
            {data.contentCounts.newEnquiries} <span className="text-xs font-normal text-slate-400">/ {data.contentCounts.totalEnquiries} total</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">Gallery &amp; Reviews</div>
          <div className="mt-1 text-2xl font-bold text-brand-charcoal">
            {data.contentCounts.galleryImages} photos • {data.contentCounts.testimonials} reviews
          </div>
        </div>
      </div>

      {/* Owner Confirmation Checklist */}
      {pendingConfirmations.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-amber-950">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <span>Items Flagged for Owner Confirmation</span>
            </div>
            <Link to="/admin/business" className="text-xs font-bold text-amber-900 underline">
              Edit Business Settings &rarr;
            </Link>
          </div>
          <ul className="mt-3 grid gap-1.5 text-xs text-amber-900 sm:grid-cols-2">
            {pendingConfirmations.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recent Bookings & Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-extrabold uppercase text-brand-charcoal">
              Recent Booking Requests
            </h3>
            <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-xs font-bold text-brand-red hover:underline">
              <span>Manage All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data.recentBookings.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No bookings submitted yet. New customer bookings from /book will appear here immediately.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {data.recentBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-bold text-brand-charcoal">
                      {b.customer_name}{' '}
                      <span className="font-mono text-xs font-normal text-slate-500">({b.reference})</span>
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {b.service_name} • {b.tyre_size} • {b.postcode} • {b.preferred_date}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      STATUS_BADGE[b.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-extrabold uppercase text-brand-charcoal">
              Recent Contact Enquiries
            </h3>
            <Link to="/admin/contact" className="inline-flex items-center gap-1 text-xs font-bold text-brand-red hover:underline">
              <span>View Inbox</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data.recentEnquiries.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No enquiries received yet. Messages from the Contact page will appear here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {data.recentEnquiries.map((e) => (
                <div key={e.id} className="py-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-brand-charcoal">
                      <Mail className="h-3.5 w-3.5 text-brand-red" />
                      <span>{e.name}</span>
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {e.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">{e.subject || e.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Activity Log */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-brand-red" />
          <h3 className="font-display text-xl font-extrabold uppercase text-brand-charcoal">
            Recent System &amp; Booking Activity
          </h3>
        </div>
        {data.recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No recorded activity yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {data.recentActivity.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-slate-700">
                    {log.action}
                  </span>{' '}
                  <span className="text-slate-700">{log.details}</span>
                </div>
                <span className="text-slate-400">{log.created_at}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
