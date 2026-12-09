import { useCallback, useEffect, useState } from 'react';
import { Edit2, Save, X } from 'lucide-react';
import { api } from '../../services/api';
import { ImageUploadField } from '../../components/ImageUploadField';
import type { PageRecord } from '../../types';

export function AdminPagesPage() {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [selected, setSelected] = useState<PageRecord | null>(null);
  const [contentJson, setContentJson] = useState('{}');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await api.getPages(true);
    setPages(res.pages);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (p: PageRecord) => {
    setError('');
    setMessage('');
    setSelected({ ...p });
    setContentJson(JSON.stringify(p.content || {}, null, 2));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const parsedContent = JSON.parse(contentJson || '{}');
      await api.updatePage(selected.id, {
        title: selected.title,
        hero_heading: selected.hero_heading,
        hero_subheading: selected.hero_subheading,
        hero_image: selected.hero_image,
        hero_image_alt: selected.hero_image_alt,
        cta_text: selected.cta_text,
        cta_link: selected.cta_link,
        content: parsedContent,
        seo_title: selected.seo_title,
        meta_description: selected.meta_description,
        is_published: selected.is_published,
      });
      setMessage(`Saved changes to "${selected.title}" page.`);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to save page. Please check JSON syntax.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-extrabold uppercase text-brand-charcoal">
          Manage Pages
        </h2>
        <p className="text-sm text-slate-500">
          Edit headings, descriptions, hero imagery, structured sections, CTA labels, and SEO across all website and legal pages.
        </p>
      </div>

      {selected && (
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <span className="font-mono text-xs text-brand-red">/{selected.slug}</span>
              <h3 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
                Editing: {selected.title}
              </h3>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-5 w-5" />
            </button>
          </div>

          {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
          {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Page Title</label>
              <input
                type="text"
                value={selected.title}
                onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Hero Heading</label>
              <input
                type="text"
                value={selected.hero_heading}
                onChange={(e) => setSelected({ ...selected, hero_heading: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Hero Subheading / Description</label>
            <textarea
              rows={2}
              value={selected.hero_subheading}
              onChange={(e) => setSelected({ ...selected, hero_subheading: e.target.value })}
              className="input-field"
            />
          </div>

          <ImageUploadField
            label="Hero Image"
            value={selected.hero_image}
            onChange={(url) => setSelected({ ...selected, hero_image: url })}
            folder="pages"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-field">Hero Image Alt Text</label>
              <input
                type="text"
                value={selected.hero_image_alt}
                onChange={(e) => setSelected({ ...selected, hero_image_alt: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">CTA Button Text</label>
              <input
                type="text"
                value={selected.cta_text}
                onChange={(e) => setSelected({ ...selected, cta_text: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">CTA Link</label>
              <input
                type="text"
                value={selected.cta_link}
                onChange={(e) => setSelected({ ...selected, cta_link: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Structured Page Content Sections (JSON)</label>
            <textarea
              rows={9}
              value={contentJson}
              onChange={(e) => setContentJson(e.target.value)}
              className="input-field font-mono text-xs"
            />
          </div>

          <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div>
              <label className="label-field">SEO Title</label>
              <input
                type="text"
                value={selected.seo_title}
                onChange={(e) => setSelected({ ...selected, seo_title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Meta Description</label>
              <input
                type="text"
                value={selected.meta_description}
                onChange={(e) => setSelected({ ...selected, meta_description: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={selected.is_published}
                onChange={(e) => setSelected({ ...selected, is_published: e.target.checked })}
              />
              <span>Published</span>
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setSelected(null)} className="btn-secondary">Close</button>
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Page'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="min-w-0">
              <div className="font-bold text-brand-charcoal">{p.title}</div>
              <div className="font-mono text-xs text-slate-400">/{p.slug}</div>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  p.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {p.is_published ? 'Published' : 'Hidden'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => startEdit(p)}
              className="btn-secondary py-2 px-3 text-xs"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
