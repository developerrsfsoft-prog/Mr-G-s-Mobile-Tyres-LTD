import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';
import type { TestimonialItem } from '../../types';

const EMPTY = {
  author_name: '',
  rating: 5,
  review_text: '',
  source: 'Facebook',
  review_date: '',
  is_verified: true,
  is_published: true,
  sort_order: 0,
};

export function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getTestimonials(true);
    setItems(res.testimonials);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId === 'new') {
        await api.createTestimonial(form);
      } else if (typeof editingId === 'number') {
        await api.updateTestimonial(editingId, form);
      }
      setEditingId(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: TestimonialItem) => {
    if (!window.confirm(`Delete review by ${item.author_name}?`)) return;
    await api.deleteTestimonial(item.id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage Testimonials
          </h2>
          <p className="text-sm text-slate-500">
            Publish verified customer reviews from Facebook, Google, or direct customer feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setEditingId('new');
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Verified Review</span>
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
              {editingId === 'new' ? 'Add Verified Review' : 'Edit Review'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-slate-400">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="label-field">Customer Name *</label>
              <input
                type="text"
                required
                value={form.author_name}
                onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Rating (1–5)</label>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="input-field"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Source</label>
              <input
                type="text"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                placeholder="Facebook / Google"
                className="input-field"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Review Date</label>
              <input
                type="text"
                value={form.review_date}
                onChange={(e) => setForm({ ...form, review_date: e.target.value })}
                placeholder="e.g. 19 September"
                className="input-field"
              />
            </div>
            <div className="flex items-end gap-6 pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.is_verified}
                  onChange={(e) => setForm({ ...form, is_verified: e.target.checked })}
                />
                <span>Verified Customer</span>
              </label>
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
          <div>
            <label className="label-field">Review Text *</label>
            <textarea
              rows={3}
              required
              value={form.review_text}
              onChange={(e) => setForm({ ...form, review_text: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Review'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-slate-500">
                    {item.source} {item.review_date ? `• ${item.review_date}` : ''}
                  </span>
                </div>
                <h3 className="mt-1 font-bold text-brand-charcoal">{item.author_name}</h3>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      author_name: item.author_name,
                      rating: item.rating,
                      review_text: item.review_text,
                      source: item.source,
                      review_date: item.review_date,
                      is_verified: item.is_verified,
                      is_published: item.is_published,
                      sort_order: item.sort_order,
                    });
                    setEditingId(item.id);
                  }}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-3 text-sm italic text-slate-600">&ldquo;{item.review_text}&rdquo;</p>
          </div>
        ))}
      </div>
    </div>
  );
}
