import { useEffect, useState } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { SeoSettings } from '../../types';

export function AdminSeoPage() {
  const { seo, refreshSite } = useSite();
  const [form, setForm] = useState<Partial<SeoSettings>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (seo) setForm(seo);
  }, [seo]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.updateSeo(form);
      await refreshSite();
      setMessage('SEO settings saved. Sitemap and robots.txt reflect changes immediately.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage Technical SEO
          </h2>
          <p className="text-sm text-slate-500">
            Configure canonical URLs, default Open Graph tags, LocalBusiness JSON-LD schema, and robots.txt.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="btn-secondary py-2 text-xs">
            <span>sitemap.xml</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a href="/robots.txt" target="_blank" rel="noreferrer" className="btn-secondary py-2 text-xs">
            <span>robots.txt</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Site Name</label>
            <input
              type="text"
              value={form.site_name || ''}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Canonical Base URL (e.g. https://mrgsmobiletyres.co.uk)</label>
            <input
              type="url"
              value={form.canonical_base_url || ''}
              onChange={(e) => setForm({ ...form, canonical_base_url: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-field">Default SEO Title</label>
          <input
            type="text"
            value={form.default_title || ''}
            onChange={(e) => setForm({ ...form, default_title: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="label-field">Default Meta Description</label>
          <textarea
            rows={2}
            value={form.default_description || ''}
            onChange={(e) => setForm({ ...form, default_description: e.target.value })}
            className="input-field"
          />
        </div>

        <ImageUploadField
          label="Default Social Share / Open Graph Image"
          value={form.default_og_image || ''}
          onChange={(url) => setForm({ ...form, default_og_image: url })}
          folder="seo"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-field">Schema.org Type</label>
            <input
              type="text"
              value={form.local_business_type || 'TireShop'}
              onChange={(e) => setForm({ ...form, local_business_type: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Base Latitude</label>
            <input
              type="text"
              value={form.geo_lat || ''}
              onChange={(e) => setForm({ ...form, geo_lat: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Base Longitude</label>
            <input
              type="text"
              value={form.geo_lng || ''}
              onChange={(e) => setForm({ ...form, geo_lng: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-field">robots.txt Content</label>
          <textarea
            rows={5}
            value={form.robots_txt || ''}
            onChange={(e) => setForm({ ...form, robots_txt: e.target.value })}
            className="input-field font-mono text-xs"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save SEO Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
