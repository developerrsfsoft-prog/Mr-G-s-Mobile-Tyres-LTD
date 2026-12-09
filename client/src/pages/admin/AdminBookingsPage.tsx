import { useCallback, useEffect, useState } from 'react';
import { Calendar, Eye, Search, Trash2, X, Save } from 'lucide-react';
import { api } from '../../services/api';
import type { BookingRecord, BookingStatus } from '../../types';

const STATUSES: BookingStatus[] = ['Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'];

const STATUS_STYLE: Record<BookingStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Contacted: 'bg-sky-100 text-sky-800',
  Confirmed: 'bg-indigo-100 text-indigo-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-800',
};

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getBookings({
        status: statusFilter,
        date: dateFilter || undefined,
        search: search.trim() || undefined,
      });
      setBookings(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter, search]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openBooking = (b: BookingRecord) => {
    setSelected(b);
    setEditStatus(b.status);
    setEditNotes(b.internal_notes || '');
  };

  const handleSaveBooking = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api.updateBooking(selected.id, {
        status: editStatus,
        internal_notes: editNotes,
      });
      setSelected(res.booking);
      await loadBookings();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: BookingRecord) => {
    if (!window.confirm(`Permanently delete booking ${b.reference} (${b.customer_name})?`)) return;
    await api.deleteBooking(b.id);
    if (selected?.id === b.id) setSelected(null);
    await loadBookings();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Bookings
        </h2>
        <p className="text-sm text-slate-500">
          Review booking requests, verify stock &amp; availability, update statuses, and record internal notes.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, phone, reg, postcode..."
            className="input-field pl-9"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field pl-9"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Vehicle &amp; Tyre</th>
                <th className="px-4 py-3">Location &amp; Slot</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No bookings found matching your filters.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-brand-charcoal">
                      {b.reference}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-brand-charcoal">{b.customer_name}</div>
                      <div className="text-xs text-slate-500">{b.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{b.service_name}</div>
                      <div className="text-xs text-slate-500">
                        {b.vehicle_make} {b.vehicle_model} ({b.vehicle_registration}) • {b.tyre_size} x{b.tyre_quantity}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{b.postcode}</div>
                      <div className="text-xs text-slate-500">
                        {b.preferred_date} ({b.preferred_time})
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[b.status]}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openBooking(b)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:border-brand-charcoal hover:bg-slate-100"
                          title="Inspect & update booking"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          title="Delete booking"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-brand-red">{selected.reference}</span>
                <h3 className="font-display text-2xl font-extrabold uppercase text-brand-charcoal">
                  Booking Details — {selected.customer_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase text-slate-500">Customer</div>
                <p className="mt-1 font-bold">{selected.customer_name}</p>
                <p>{selected.customer_phone}</p>
                <p className="break-all text-slate-600">{selected.customer_email}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase text-slate-500">Vehicle</div>
                <p className="mt-1 font-bold">
                  {selected.vehicle_make} {selected.vehicle_model}
                </p>
                <p>Reg: {selected.vehicle_registration}</p>
                <p className="text-slate-600">{selected.vehicle_type}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase text-slate-500">Tyre &amp; Service</div>
                <p className="mt-1 font-bold">{selected.service_name}</p>
                <p>
                  Size: <strong>{selected.tyre_size}</strong> (Qty: {selected.tyre_quantity})
                </p>
                {selected.additional_info && (
                  <p className="mt-1 text-xs text-slate-600">Notes: {selected.additional_info}</p>
                )}
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase text-slate-500">Location &amp; Preferred Slot</div>
                <p className="mt-1 font-bold">
                  {selected.location_address}, {selected.postcode}
                </p>
                {selected.access_instructions && (
                  <p className="text-xs text-slate-600">Access: {selected.access_instructions}</p>
                )}
                <p className="mt-1 text-slate-700">
                  {selected.preferred_date} — {selected.preferred_time}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4 border-t border-slate-200 pt-5">
              <div>
                <label className="label-field">Booking Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                  className="input-field"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">Internal Admin Notes (Quote, Tyre Supplier ETA, Technician Notes)</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add internal notes not visible to customer..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setSelected(null)} className="btn-secondary">
                  Close
                </button>
                <button type="button" onClick={handleSaveBooking} disabled={saving} className="btn-primary">
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
