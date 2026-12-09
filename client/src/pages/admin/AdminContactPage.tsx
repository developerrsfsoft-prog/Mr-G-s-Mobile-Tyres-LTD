import { useCallback, useEffect, useState } from 'react';
import { Mail, Save, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import type { BusinessSettings, EnquiryRecord } from '../../types';

export function AdminContactPage() {
  const { settings, refreshSite } = useSite();
  const [form, setForm] = useState<Partial<BusinessSettings>>({});
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadEnquiries = useCallback(async () => {
    const res = await api.getEnquiries();
    setEnquiries(res.enquiries);
  }, []);

  useEffect(() => {
    if (settings) setForm(settings);
    loadEnquiries();
  }, [settings, loadEnquiries]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.updateSettings({
        phone: form.phone,
        phone_display: form.phone_display,
        email: form.email,
        whatsapp: form.whatsapp,
        address_line1: form.address_line1,
        address_line2: form.address_line2,
        city: form.city,
        county: form.county,
        postcode: form.postcode,
        country: form.country,
        show_map: form.show_map,
        map_embed_query: form.map_embed_query,
        facebook_url: form.facebook_url,
        instagram_url: form.instagram_url,
        google_business_url: form.google_business_url,
      });
      await refreshSite();
      setMessage('Contact & social details updated.');
    } finally {
      setSaving(false);
    }
  };

  const updateEnquiryStatus = async (id: number, status: EnquiryRecord['status']) => {
    await api.updateEnquiry(id, { status });
    await loadEnquiries();
  };

  const deleteEnquiry = async (id: number) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    await api.deleteEnquiry(id);
    await loadEnquiries();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Contact Information &amp; Enquiries
        </h2>
        <p className="text-sm text-slate-500">
          Update phone numbers, WhatsApp, email, registered office address, social URLs, and manage customer enquiries.
        </p>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <h3 className="font-display text-xl font-bold uppercase text-brand-charcoal">Direct Contact &amp; Socials</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label-field">Phone (E.164 for tel:)</label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+447709935346"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Phone Display Format</label>
            <input
              type="text"
              value={form.phone_display || ''}
              onChange={(e) => setForm({ ...form, phone_display: e.target.value })}
              placeholder="07709 935346"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp || ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="447709935346"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Contact Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Address Line 1</label>
            <input
              type="text"
              value={form.address_line1 || ''}
              onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Address Line 2 / Locality</label>
            <input
              type="text"
              value={form.address_line2 || ''}
              onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Town / City</label>
            <input
              type="text"
              value={form.city || ''}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">County</label>
            <input
              type="text"
              value={form.county || ''}
              onChange={(e) => setForm({ ...form, county: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Postcode</label>
            <input
              type="text"
              value={form.postcode || ''}
              onChange={(e) => setForm({ ...form, postcode: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Google Map Query</label>
            <input
              type="text"
              value={form.map_embed_query || ''}
              onChange={(e) => setForm({ ...form, map_embed_query: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url || ''}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url || ''}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Google Business Profile URL</label>
            <input
              type="url"
              value={form.google_business_url || ''}
              onChange={(e) => setForm({ ...form, google_business_url: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={Boolean(form.show_map)}
              onChange={(e) => setForm({ ...form, show_map: e.target.checked })}
            />
            <span>Display Google Map on Contact Page</span>
          </label>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Contact Info'}</span>
          </button>
        </div>
      </form>

      {/* Contact Enquiries Inbox */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-brand-red" />
          <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
            Customer Contact Enquiries ({enquiries.length})
          </h3>
        </div>
        {enquiries.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No contact enquiries submitted yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {enquiries.map((e) => (
              <div key={e.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-brand-charcoal">{e.name}</span>{' '}
                    <span className="text-xs text-slate-500">
                      ({e.email}{e.phone ? ` • ${e.phone}` : ''})
                    </span>
                    <div className="text-xs font-semibold text-brand-red">{e.subject || 'General Enquiry'}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={e.status}
                      onChange={(ev) => updateEnquiryStatus(e.id, ev.target.value as EnquiryRecord['status'])}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                    >
                      {['New', 'Read', 'Replied', 'Archived'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(e.id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{e.message}</p>
                <div className="mt-1 text-[11px] text-slate-400">Received {e.created_at}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
