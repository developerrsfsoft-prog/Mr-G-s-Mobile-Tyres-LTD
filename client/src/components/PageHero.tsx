import type { ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';

interface PageHeroProps {
  breadcrumbs: BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  actions?: ReactNode;
  rightSlot?: ReactNode;
}

export function PageHero({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  image = '/images/hero-mobile-tyre.webp',
  imageAlt = '',
  actions,
  rightSlot,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-brand-charcoal text-white">
      {/* Full-bleed HD Photo Background */}
      {image && (
        <img
          src={image}
          alt={imageAlt}
          aria-hidden={!imageAlt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
      )}
      {/* Multi-stop cinematic charcoal & subtle crimson scrim */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(11,13,18,0.95) 0%, rgba(14,16,21,0.86) 52%, rgba(36,28,10,0.72) 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-red/60 to-transparent" />

      <div className="container-site relative py-14 sm:py-18 lg:py-20">
        <Breadcrumbs items={breadcrumbs} light />

        <div className={rightSlot ? 'grid items-center gap-10 lg:grid-cols-12' : 'max-w-3xl'}>
          <div className={rightSlot ? 'lg:col-span-7' : ''}>
            {eyebrow && (
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-red/50 bg-brand-red/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-red-light backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
                <span>{eyebrow}</span>
              </div>
            )}
            <h1 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {subtitle}
              </p>
            )}
            {actions && <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>}
          </div>

          {rightSlot && <div className="lg:col-span-5">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
}
