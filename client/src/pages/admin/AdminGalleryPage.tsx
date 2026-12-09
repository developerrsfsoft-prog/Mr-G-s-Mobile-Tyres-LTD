import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { GalleryImageItem } from '../../types';

const EMPTY = {
  title: '',
  caption: '',
  alt_text: '',
  category: 'Mobile Fitting',
  image_url: '',
  is_published: true,
  sort_order: 0,
};

export function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImageItem[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getGallery(true);
    setImages(res.images);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (img: GalleryImageItem) => {
    setForm({
      title: img.title,
      caption: img.caption,
      alt_text: img.alt_text,
      category: img.category,
      image_url: img.image_url,
      is_published: img.is_published,
      sort_order: img.sort_order,
    });
    setEditingId(img.id);
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.image_url) {
      setError('Please upload an image file first.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      if (editingId === 'new') {
        await api.createGalleryImage(form);
      } else if (typeof editingId === 'number') {
        await api.updateGalleryImage(editingId, form);
      }
      setEditingId(null);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to save gallery image.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (img: GalleryImageItem) => {
    if (!window.confirm(`Delete "${img.title}" from the gallery?`)) return;
    await api.deleteGalleryImage(img.id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage Gallery
          </h2>
          <p className="text-sm text-slate-500">
            Upload, preview, replace, caption, and delete genuine company work photos (auto-optimised to WebP).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setEditingId('new');
            setError('');
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Upload Gallery Photo</span>
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
              {editingId === 'new' ? 'Add Genuine Company Photo' : 'Edit / Replace Gallery Photo'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <ImageUploadField
            label="Photo File *"
            value={form.image_url}
            onChange={(url) => setForm({ ...form, image_url: url })}
            folder="gallery"
            helperText="Upload genuine Mr G's Mobile Tyres LTD vans, roadside callouts, or tyre fitting work. Automatically converted to WebP."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Photo Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Late-Night A-Road Tyre Replacement"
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
                placeholder="Mobile Fitting, Roadside Emergency, Commercial Fleet..."
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Descriptive Alt Text (for SEO &amp; Accessibility) *</label>
            <input
              type="text"
              required
              value={form.alt_text}
              onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
              placeholder="Describe what is shown in the photograph"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field">Caption (Optional)</label>
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              <span>Visible on Public Gallery</span>
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Photo'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No gallery photos uploaded yet. Click <strong>Upload Gallery Photo</strong> to add genuine business photographs.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => (
            <div key={img.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={img.image_url} alt={img.alt_text} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-brand-red">{img.category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      img.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {img.is_published ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <h3 className="mt-1 font-bold text-brand-charcoal">{img.title}</h3>
                {img.caption && <p className="mt-1 text-xs text-slate-600">{img.caption}</p>}
                <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                  <button type="button" onClick={() => startEdit(img)} className="btn-secondary flex-1 py-1.5 text-xs">
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit / Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(img)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
