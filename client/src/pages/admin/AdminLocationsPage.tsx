import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { LocationItem } from '../../types';

const EMPTY_LOC = {
  name: '',
  slug: '',
  region: 'Pembrokeshire, Wales',
  postcode_prefix: '',
  short_description: '',
  hero_heading: '',
  hero_subheading: '',
  content: '',
  coverage_details: '',
  roads_covered: '',
  image_url: '/images/area-milford-haven.webp',
  image_alt: '',
  faqsJson: '[]',
  is_primary_base: false,
  seo_title: '',
  meta_description: '',
  sort_order: 0,
  is_published: true,
};

export function AdminLocationsPage() {
  const { refreshSite } = useSite();
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY_LOC);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getLocations(true);
    setLocations(res.locations);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (loc: LocationItem) => {
    setError('');
    setForm({
      name: loc.name,
      slug: loc.slug,
      region: loc.region,
      postcode_prefix: loc.postcode_prefix,
      short_description: loc.short_description,
      hero_heading: loc.hero_heading,
      hero_subheading: loc.hero_subheading,
      content: loc.content,
      coverage_details: loc.coverage_details,
      roads_covered: loc.roads_covered,
      image_url: loc.image_url,
      image_alt: loc.image_alt,
      faqsJson: JSON.stringify(loc.faqs, null, 2),
      is_primary_base: loc.is_primary_base,
      seo_title: loc.seo_title,
      meta_description: loc.meta_description,
      sort_order: loc.sort_order,
      is_published: loc.is_published,
    });
    setEditingId(loc.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        region: form.region,
        postcode_prefix: form.postcode_prefix,
        short_description: form.short_description,
        hero_heading: form.hero_heading,
        hero_subheading: form.hero_subheading,
        content: form.content,
        coverage_details: form.coverage_details,
        roads_covered: form.roads_covered,
        image_url: form.image_url,
        image_alt: form.image_alt,
        faqs: JSON.parse(form.faqsJson || '[]'),
        is_primary_base: form.is_primary_base,
        seo_title: form.seo_title,
        meta_description: form.meta_description,
        sort_order: Number(form.sort_order),
        is_published: form.is_published,
      };

      if (editingId === 'new') {
        await api.createLocation(payload);
      } else if (typeof editingId === 'number') {
        await api.updateLocation(editingId, payload);
      }
      setEditingId(null);
      await load();
      await refreshSite();
    } catch (err: any) {
      setError(err.message || 'Failed to save location.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (loc: LocationItem) => {
    await api.updateLocation(loc.id, { is_published: !loc.is_published });
    await load();
    await refreshSite();
  };

  const handleDelete = async (loc: LocationItem) => {
    if (!window.confirm(`Delete location "${loc.name}"?`)) return;
    await api.deleteLocation(loc.id);
    await load();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage Locations
          </h2>
          <p className="text-sm text-slate-500">
            Add or edit verified service area pages. Only publish locations the business genuinely covers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_LOC);
            setEditingId('new');
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Location</span>
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
              {editingId === 'new' ? 'New Service Area' : 'Edit Service Area'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="label-field">Location Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Region *</label>
              <input
                type="text"
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Postcode Prefix</label>
              <input
                type="text"
                value={form.postcode_prefix}
                onChange={(e) => setForm({ ...form, postcode_prefix: e.target.value })}
                placeholder="e.g. SA73"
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
              <label className="label-field">Hero Subheading</label>
              <input
                type="text"
                value={form.hero_subheading}
                onChange={(e) => setForm({ ...form, hero_subheading: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Short Card Summary *</label>
            <textarea
              rows={2}
              required
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Original Local Content *</label>
            <textarea
              rows={5}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Coverage Details</label>
              <textarea
                rows={3}
                value={form.coverage_details}
                onChange={(e) => setForm({ ...form, coverage_details: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Key Roads Covered</label>
              <textarea
                rows={3}
                value={form.roads_covered}
                onChange={(e) => setForm({ ...form, roads_covered: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <ImageUploadField
            label="Location Image"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
            folder="locations"
          />

          <div>
            <label className="label-field">Location FAQs (JSON Array)</label>
            <textarea
              rows={4}
              value={form.faqsJson}
              onChange={(e) => setForm({ ...form, faqsJson: e.target.value })}
              className="input-field font-mono text-xs"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              <span>Published</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_primary_base}
                onChange={(e) => setForm({ ...form, is_primary_base: e.target.checked })}
              />
              <span>Primary Registered Base</span>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Location'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {locations.map((loc) => (
          <div key={loc.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-red">{loc.postcode_prefix || loc.region}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    loc.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {loc.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="mt-1 font-display text-xl font-bold uppercase text-brand-charcoal">{loc.name}</h3>
              <p className="font-mono text-xs text-slate-400">/areas/{loc.slug}</p>
              <p className="mt-2 text-xs text-slate-600">{loc.short_description}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <button type="button" onClick={() => startEdit(loc)} className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100">
                <Edit2 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => togglePublish(loc)} className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100">
                {loc.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => handleDelete(loc)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
