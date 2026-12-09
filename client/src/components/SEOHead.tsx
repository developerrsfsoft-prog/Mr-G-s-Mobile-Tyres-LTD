import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SEOHead({
  title,
  description,
  canonicalPath,
  ogImage,
  noIndex = false,
  structuredData,
}: SEOHeadProps) {
  const { settings, seo } = useSite();
  const location = useLocation();

  useEffect(() => {
    const siteName = seo?.site_name || settings?.business_name || "Mr G's Mobile Tyres LTD";
    const resolvedTitle = title
      ? title.includes(siteName)
        ? title
        : `${title} | ${siteName}`
      : seo?.default_title || siteName;

    const resolvedDescription =
      description ||
      seo?.default_description ||
      settings?.short_description ||
      "24/7 Mobile Tyre Fitting across Milford Haven & Pembrokeshire.";

    const baseUrl = (seo?.canonical_base_url || window.location.origin).replace(/\/+$/, '');
    const path = canonicalPath ?? location.pathname;
    const canonicalUrl = `${baseUrl}${path === '/' ? '' : path}`;
    const resolvedOgImage = ogImage || seo?.default_og_image || '/images/hero-mobile-tyre.webp';
    const absoluteOgImage = resolvedOgImage.startsWith('http')
      ? resolvedOgImage
      : `${baseUrl}${resolvedOgImage.startsWith('/') ? '' : '/'}${resolvedOgImage}`;

    document.title = resolvedTitle;
    upsertMeta('name', 'description', resolvedDescription);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', canonicalUrl);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDescription);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteOgImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', resolvedTitle);
    upsertMeta('name', 'twitter:description', resolvedDescription);
    upsertMeta('name', 'twitter:image', absoluteOgImage);

    // LocalBusiness / TireShop verified JSON-LD + page-specific structured data
    const schemas: Array<Record<string, unknown>> = [];

    if (settings && !noIndex) {
      const localBusiness: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': seo?.local_business_type || 'TireShop',
        name: settings.business_name,
        legalName: settings.legal_name,
        url: baseUrl,
        telephone: settings.phone || undefined,
        email: settings.email || undefined,
        description: settings.short_description,
        areaServed: [
          { '@type': 'City', name: 'Milford Haven' },
          { '@type': 'AdministrativeArea', name: 'Pembrokeshire' },
        ],
        address: {
          '@type': 'PostalAddress',
          streetAddress: [settings.address_line1, settings.address_line2].filter(Boolean).join(', '),
          addressLocality: settings.city,
          addressRegion: settings.county,
          postalCode: settings.postcode,
          addressCountry: 'GB',
        },
        sameAs: [settings.facebook_url, settings.instagram_url, settings.google_business_url].filter(Boolean),
      };

      if (seo?.geo_lat && seo?.geo_lng) {
        localBusiness.geo = {
          '@type': 'GeoCoordinates',
          latitude: Number(seo.geo_lat),
          longitude: Number(seo.geo_lng),
        };
      }

      schemas.push(localBusiness);
    }

    if (structuredData) {
      if (Array.isArray(structuredData)) {
        schemas.push(...structuredData);
      } else {
        schemas.push(structuredData);
      }
    }

    const scriptId = 'mrgs-jsonld-seo';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (schemas.length > 0) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, canonicalPath, ogImage, noIndex, structuredData, settings, seo, location.pathname]);

  return null;
}
