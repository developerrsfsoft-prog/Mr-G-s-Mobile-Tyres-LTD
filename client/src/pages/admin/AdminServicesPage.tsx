import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { ServiceItem } from '../../types';

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'Core Mobile Services',
  short_description: '',
  hero_heading: '',
  hero_subheading: '',
  full_description: '',
  image_url: '/images/service-mobile-fitting.webp',
  image_alt: '',
  icon_name: 'Wrench',
  benefitsText: '',
  vehicleTypesText: '',
  processJson: '[]',
  faqsJson: '[]',
  cta_text: 'Book This Service',
  seo_title: '',
  meta_description: '',
  sort_order: 0,
  is_featured: true,
  is_published: true,
};

export function AdminServicesPage() {
  const { refreshSite } = useSite();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getServices(true);
    setServices(res.services);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startNew = () => {
    setError('');
    setForm(EMPTY_FORM);
    setEditingId('new');
  };

  const startEdit = (s: ServiceItem) => {
    setError('');
    setForm({
      name: s.name,
      slug: s.slug,
      category: s.category,
      short_description: s.short_description,
      hero_heading: s.hero_heading,
      hero_subheading: s.hero_subheading,
      full_description: s.full_description,
      image_url: s.image_url,
      image_alt: s.image_alt,
      icon_name: s.icon_name || 'Wrench',
      benefitsText: s.benefits.join('\n'),
      vehicleTypesText: s.vehicle_types.join(', '),
      processJson: JSON.stringify(s.process_steps, null, 2),
      faqsJson: JSON.stringify(s.faqs, null, 2),
      cta_text: s.cta_text,
      seo_title: s.seo_title,
      meta_description: s.meta_description,
      sort_order: s.sort_order,
      is_featured: s.is_featured,
      is_published: s.is_published,
    });
    setEditingId(s.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const process_steps = JSON.parse(form.processJson || '[]');
      const faqs = JSON.parse(form.faqsJson || '[]');
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        category: form.category,
        short_description: form.short_description,
        hero_heading: form.hero_heading,
        hero_subheading: form.hero_subheading,
        full_description: form.full_description,
        image_url: form.image_url,
        image_alt: form.image_alt,
        icon_name: form.icon_name,
        benefits: form.benefitsText.split('\n').map((x) => x.trim()).filter(Boolean),
        vehicle_types: form.vehicleTypesText.split(',').map((x) => x.trim()).filter(Boolean),
        process_steps,
        faqs,
        cta_text: form.cta_text,
        seo_title: form.seo_title,
        meta_description: form.meta_description,
        sort_order: Number(form.sort_order),
        is_featured: form.is_featured,
        is_published: form.is_published,
      };

      if (editingId === 'new') {
        await api.createService(payload);
      } else if (typeof editingId === 'number') {
        await api.updateService(editingId, payload);
      }
      setEditingId(null);
      await load();
      await refreshSite();
    } catch (err: any) {
      setError(err.message || 'Failed to save service. Verify JSON syntax for steps/FAQs.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (s: ServiceItem) => {
    await api.updateService(s.id, { is_published: !s.is_published });
    await load();
    await refreshSite();
  };

  const handleDelete = async (s: ServiceItem) => {
    if (!window.confirm(`Delete service "${s.name}"?`)) return;
    await api.deleteService(s.id);
    await load();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage Services
          </h2>
          <p className="text-sm text-slate-500">
            Add, edit, publish/unpublish, and upload imagery for individual mobile tyre service pages.
          </p>
        </div>
        <button type="button" onClick={startNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
              {editingId === 'new' ? 'Create New Service' : 'Edit Service'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-field">Service Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">URL Slug (e.g. mobile-tyre-fitting)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="Auto-generated if blank"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Category *</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Hero Heading *</label>
              <input
                type="text"
                required
                value={form.hero_heading}
                onChange={(e) => setForm({ ...form, hero_heading: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">CTA Button Text</label>
              <input
                type="text"
                value={form.cta_text}
                onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Hero Subheading</label>
            <input
              type="text"
              value={form.hero_subheading}
              onChange={(e) => setForm({ ...form, hero_subheading: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Short Summary (for cards) *</label>
            <textarea
              rows={2}
              required
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Full Service Description *</label>
            <textarea
              rows={5}
              required
              value={form.full_description}
              onChange={(e) => setForm({ ...form, full_description: e.target.value })}
              className="input-field"
            />
          </div>

          <ImageUploadField
            label="Service Image"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
            folder="services"
            helperText="Uploads are automatically converted to optimised WebP."
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label-field">Image Alt Text</label>
              <input
                type="text"
                value={form.image_alt}
                onChange={(e) => setForm({ ...form, image_alt: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Icon Name</label>
              <select
                value={form.icon_name}
                onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
                className="input-field"
              >
                {['Truck', 'Siren', 'Disc', 'RefreshCw', 'ShieldCheck', 'Car', 'Briefcase', 'Wrench'].map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Key Benefits (one per line)</label>
              <textarea
                rows={4}
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Vehicle Types (comma separated)</label>
              <input
                type="text"
                value={form.vehicleTypesText}
                onChange={(e) => setForm({ ...form, vehicleTypesText: e.target.value })}
                className="input-field"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="inline-flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={form.is_published}
                      onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    />
                    <span>Published</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Process Steps (JSON Array)</label>
              <textarea
                rows={5}
                value={form.processJson}
                onChange={(e) => setForm({ ...form, processJson: e.target.value })}
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-field">Service FAQs (JSON Array)</label>
              <textarea
                rows={5}
                value={form.faqsJson}
                onChange={(e) => setForm({ ...form, faqsJson: e.target.value })}
                className="input-field font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div>
              <label className="label-field">SEO Title</label>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">SEO Meta Description</label>
              <input
                type="text"
                value={form.meta_description}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Service'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((s) => (
          <div key={s.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-brand-red">{s.category}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    s.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {s.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="mt-1 font-display text-xl font-bold uppercase text-brand-charcoal">{s.name}</h3>
              <p className="font-mono text-xs text-slate-400">/services/{s.slug}</p>
              <p className="mt-2 line-clamp-2 text-xs text-slate-600">{s.short_description}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-1.5">
              <button
                type="button"
                onClick={() => startEdit(s)}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
                title="Edit"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => togglePublish(s)}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
                title={s.is_published ? 'Unpublish' : 'Publish'}
              >
                {s.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s)}
                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
