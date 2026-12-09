import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { PageRecord } from '../types';

export function LegalPage({ slug }: { slug: 'privacy-policy' | 'cookie-policy' | 'terms-and-conditions' }) {
  const [page, setPage] = useState<PageRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getPage(slug)
      .then((res) => setPage(res.page))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [slug]);

  const sections: Array<{ heading: string; body: string }> = page?.content?.sections || [];

  return (
    <>
      <SEOHead
        title={page?.seo_title || page?.title || 'Legal Information'}
        description={page?.meta_description}
        canonicalPath={`/${slug}`}
      />

      <section className="bg-brand-charcoal py-14 text-white">
        <div className="container-site">
          <Breadcrumbs items={[{ label: page?.title || 'Legal' }]} light />
          <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
            {page?.hero_heading || page?.title || 'Legal Policy'}
          </h1>
          {page?.hero_subheading && (
            <p className="mt-3 max-w-3xl text-slate-300">{page.hero_subheading}</p>
          )}
        </div>
      </section>

      <section className="py-14">
        <div className="container-site max-w-4xl">
          {loading ? (
            <p className="text-slate-500">Loading legal document...</p>
          ) : (
            <div className="space-y-6">
              {page?.content?.reviewNotice && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">{page.content.reviewNotice}</p>
                    <p className="mt-1 text-xs text-amber-800">
                      Editable anytime inside Admin Dashboard &rarr; Manage Pages.
                    </p>
                  </div>
                </div>
              )}

              <div className="card-surface divide-y divide-slate-200 p-6 sm:p-10">
                {sections.map((sec, idx) => (
                  <article key={idx} className={idx === 0 ? 'pb-6' : 'py-6'}>
                    <h2 className="font-display text-2xl font-bold uppercase text-brand-charcoal">
                      {sec.heading}
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                      {sec.body}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
