import { useEffect, useState } from 'react';
import { Camera, ExternalLink, Facebook, X } from 'lucide-react';
import { api } from '../services/api';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { PageHero } from '../components/PageHero';
import { BookingCtaBanner } from '../sections/BookingCtaBanner';
import type { GalleryImageItem, PageRecord } from '../types';

export function GalleryPage() {
  const { settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [images, setImages] = useState<GalleryImageItem[]>([]);
  const [category, setCategory] = useState('All');
  const [activeImage, setActiveImage] = useState<GalleryImageItem | null>(null);

  useEffect(() => {
    Promise.all([
      api.getPage('gallery').catch(() => null),
      api.getGallery(false).catch(() => ({ images: [] })),
    ]).then(([pRes, gRes]) => {
      if (pRes?.page) setPage(pRes.page);
      setImages(gRes.images || []);
    });
  }, []);

  const categories = ['All', ...Array.from(new Set(images.map((img) => img.category)))];
  const filtered = category === 'All' ? images : images.filter((img) => img.category === category);

  return (
    <>
      <SEOHead
        title={page?.seo_title || "Gallery | Mr G's Mobile Tyres LTD"}
        description={page?.meta_description}
        canonicalPath="/gallery"
      />

      <PageHero
        breadcrumbs={[{ label: 'Gallery' }]}
        eyebrow="Genuine On-Site Work"
        title={page?.hero_heading || 'Our Work Gallery'}
        subtitle={
          page?.hero_subheading ||
          "Genuine photographs of Mr G's Mobile Tyres LTD vehicles, roadside callouts, and mobile tyre fitting work."
        }
        image={page?.hero_image || '/images/service-car-tyres.webp'}
        imageAlt={page?.hero_image_alt || "Mr G's Mobile Tyres LTD work gallery"}
      />

      <section className="py-16">
        <div className="container-site">
          {images.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-red/10 text-brand-red">
                <Camera className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-display text-3xl font-extrabold uppercase text-brand-charcoal">
                {page?.content?.emptyStateHeading || 'Genuine Company Work Photos Coming Soon'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {page?.content?.emptyStateBody ||
                  "We never display unrelated stock photos as our own workmanship. Genuine photographs of Mr G's Mobile Tyres LTD mobile fitting vans, roadside callouts, and completed jobs can be uploaded anytime in the Admin Gallery Manager."}
              </p>
              {settings?.facebook_url && (
                <div className="mt-6">
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-dark"
                  >
                    <Facebook className="h-4 w-4 text-blue-400" />
                    <span>View Recent Work on Our Facebook Page</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                      category === cat
                        ? 'bg-brand-red text-brand-charcoal shadow-red'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((img) => (
                  <figure
                    key={img.id}
                    onClick={() => setActiveImage(img)}
                    className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                      <img
                        src={img.image_url}
                        alt={img.alt_text}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <figcaption className="p-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-red">
                        {img.category}
                      </span>
                      <h3 className="mt-1 font-sans text-base font-bold text-brand-charcoal">
                        {img.title}
                      </h3>
                      {img.caption && <p className="mt-1 text-xs text-slate-600">{img.caption}</p>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-brand-charcoal text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:bg-brand-red"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activeImage.image_url}
              alt={activeImage.alt_text}
              className="max-h-[72vh] w-full bg-black object-contain"
            />
            <div className="p-5">
              <span className="text-xs font-bold uppercase text-brand-red">{activeImage.category}</span>
              <h3 className="mt-1 text-lg font-bold">{activeImage.title}</h3>
              {activeImage.caption && <p className="mt-1 text-sm text-slate-300">{activeImage.caption}</p>}
            </div>
          </div>
        </div>
      )}

      <BookingCtaBanner />
    </>
  );
}
