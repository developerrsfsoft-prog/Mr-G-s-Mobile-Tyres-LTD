import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../services/api';
import type { FaqItem } from '../../types';

const EMPTY = {
  category: 'Mobile Tyre Fitting',
  question: '',
  answer: '',
  sort_order: 0,
  is_featured: false,
  is_published: true,
};

export function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getFaqs({ all: true });
    setFaqs(res.faqs);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId === 'new') {
        await api.createFaq(form);
      } else if (typeof editingId === 'number') {
        await api.updateFaq(editingId, form);
      }
      setEditingId(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (f: FaqItem) => {
    if (!window.confirm(`Delete FAQ "${f.question}"?`)) return;
    await api.deleteFaq(f.id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
            Manage FAQs
          </h2>
          <p className="text-sm text-slate-500">
            Maintain accurate answers for the FAQs page and featured homepage questions.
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
          <span>Add FAQ</span>
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
              {editingId === 'new' ? 'New FAQ' : 'Edit FAQ'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-slate-400">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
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
            <div>
              <label className="label-field">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div className="flex items-end gap-5 pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                <span>Show on Home</span>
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
            <label className="label-field">Question *</label>
            <input
              type="text"
              required
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Answer *</label>
            <textarea
              rows={4}
              required
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save FAQ'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {faqs.map((f) => (
          <div key={f.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase text-brand-red">{f.category}</span>
                {f.is_featured && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    Home Featured
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-bold text-brand-charcoal">{f.question}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.answer}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setForm({
                    category: f.category,
                    question: f.question,
                    answer: f.answer,
                    sort_order: f.sort_order,
                    is_featured: f.is_featured,
                    is_published: f.is_published,
                  });
                  setEditingId(f.id);
                }}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(f)}
                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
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
