import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { BusinessSettings } from '../../types';

export function AdminBusinessPage() {
  const { settings, refreshSite } = useSite();
  const [form, setForm] = useState<Partial<BusinessSettings>>({});
  const [confirmationsText, setConfirmationsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (settings) {
      setForm(settings);
      setConfirmationsText((settings.pending_confirmations || []).join('\n'));
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.updateSettings({
        business_name: form.business_name,
        legal_name: form.legal_name,
        company_number: form.company_number,
        tagline: form.tagline,
        short_description: form.short_description,
        logo_url: form.logo_url,
        service_areas_summary: form.service_areas_summary,
        payment_methods_note: form.payment_methods_note,
        pending_confirmations: confirmationsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await refreshSite();
      setMessage('Business information updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Business Information
        </h2>
        <p className="text-sm text-slate-500">
          Update core company identity, custom logo, service coverage summary, payment terms, and owner checklist.
        </p>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Trading Business Name</label>
            <input
              type="text"
              value={form.business_name || ''}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Registered Legal Name</label>
            <input
              type="text"
              value={form.legal_name || ''}
              onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Companies House Number</label>
            <input
              type="text"
              value={form.company_number || ''}
              onChange={(e) => setForm({ ...form, company_number: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-field">Brand Tagline</label>
          <input
            type="text"
            value={form.tagline || ''}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-field">Short Business Description</label>
          <textarea
            rows={3}
            value={form.short_description || ''}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            className="input-field"
          />
        </div>

        <ImageUploadField
          label="Custom Business Logo (Leave blank to use default vector Mr G's emblem)"
          value={form.logo_url || ''}
          onChange={(url) => setForm({ ...form, logo_url: url })}
          folder="branding"
        />

        <div>
          <label className="label-field">Service Areas Summary</label>
          <textarea
            rows={2}
            value={form.service_areas_summary || ''}
            onChange={(e) => setForm({ ...form, service_areas_summary: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-field">Payment Methods Information</label>
          <textarea
            rows={2}
            value={form.payment_methods_note || ''}
            onChange={(e) => setForm({ ...form, payment_methods_note: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-field">Items Pending Owner Confirmation (one per line — remove items once confirmed)</label>
          <textarea
            rows={5}
            value={confirmationsText}
            onChange={(e) => setConfirmationsText(e.target.value)}
            className="input-field text-xs"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Business Information'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
