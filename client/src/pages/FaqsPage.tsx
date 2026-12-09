import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../services/api';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { FaqAccordion } from '../sections/FaqAccordion';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { FaqItem, PageRecord } from '../types';

export function FaqsPage() {
  const [page, setPage] = useState<PageRecord | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      api.getPage('faqs').catch(() => null),
      api.getFaqs().catch(() => ({ faqs: [] })),
    ]).then(([pRes, fRes]) => {
      if (pRes?.page) setPage(pRes.page);
      setFaqs(fRes.faqs || []);
    });
  }, []);

  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];
  const filtered = faqs.filter((f) => {
    const matchesCat = selectedCategory === 'All' || f.category === selectedCategory;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term || f.question.toLowerCase().includes(term) || f.answer.toLowerCase().includes(term);
    return matchesCat && matchesSearch;
  });

  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }
      : undefined;

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Frequently Asked Questions | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/faqs"
        structuredData={faqSchema}
      />

      <PageHero
        breadcrumbs={[{ label: 'FAQs' }]}
        eyebrow="Help & Guidance"
        title={page?.hero_heading || 'Frequently Asked Questions'}
        subtitle={
          page?.hero_subheading ||
          'Clear, honest answers about mobile tyre fitting, tyre sizes, puncture repairs, emergency callouts, and booking appointments.'
        }
        image={page?.hero_image || '/images/service-puncture-repair.webp'}
        imageAlt={page?.hero_image_alt || 'Tyre inspection and mobile tyre fitting FAQs'}
      />

      <section className="py-16">
        <div className="container-site max-w-4xl">
          <div className="mb-8 space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions (e.g. tyre size, 24/7, puncture, Milford Haven)..."
                className="input-field pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                    selectedCategory === cat
                      ? 'bg-brand-red text-brand-charcoal shadow-red'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length > 0 ? (
            <FaqAccordion items={filtered} />
          ) : (
            <div className="card-surface p-10 text-center text-slate-500">
              No FAQs matched your search. Try another keyword or call 07709 935346.
            </div>
          )}
        </div>
      </section>

      <BookingCtaBanner />
    </>
  );
}
