import { useEffect } from 'react';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_TITLE,
  SITE_NAME,
  toAbsoluteUrl,
} from '../seo/site';

const MANAGED_ATTRIBUTE = 'data-techcareeradda-seo';

type StructuredData = Record<string, unknown> | Array<Record<string, unknown>>;

interface SeoProps {
  title?: string;
  description?: string;
  keywords?: string;
  path?: string;
  canonical?: string;
  image?: string;
  type?: string;
  robots?: string;
  structuredData?: StructuredData;
}

function upsertMeta(attribute: 'name' | 'property', key: string, content?: string) {
  const selector = `meta[${attribute}="${key}"][${MANAGED_ATTRIBUTE}="true"]`;
  const existing = document.head.querySelector(selector);

  if (!content) {
    existing?.remove();
    return;
  }

  const meta = existing || document.createElement('meta');
  meta.setAttribute(attribute, key);
  meta.setAttribute('content', content);
  meta.setAttribute(MANAGED_ATTRIBUTE, 'true');

  if (!existing) {
    document.head.appendChild(meta);
  }
}

function upsertCanonical(href: string) {
  const existing = document.head.querySelector(`link[rel="canonical"][${MANAGED_ATTRIBUTE}="true"]`);
  const link = existing || document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
  link.setAttribute(MANAGED_ATTRIBUTE, 'true');

  if (!existing) {
    document.head.appendChild(link);
  }
}

function syncStructuredData(structuredData?: StructuredData) {
  const payload = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  const existingScripts = Array.from(
    document.head.querySelectorAll(`script[type="application/ld+json"][${MANAGED_ATTRIBUTE}="true"]`)
  );

  existingScripts.forEach((script, index) => {
    if (index >= payload.length) {
      script.remove();
    }
  });

  payload.forEach((entry, index) => {
    const existing = existingScripts[index] || document.createElement('script');
    existing.setAttribute('type', 'application/ld+json');
    existing.setAttribute(MANAGED_ATTRIBUTE, 'true');
    existing.textContent = JSON.stringify(entry);

    if (!existingScripts[index]) {
      document.head.appendChild(existing);
    }
  });
}

export default function Seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  path = '/',
  canonical,
  image,
  type = 'website',
  robots,
  structuredData,
}: SeoProps) {
  useEffect(() => {
    const canonicalUrl = canonical || toAbsoluteUrl(path);
    const imageUrl = image ? toAbsoluteUrl(image) : undefined;

    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);

    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);

    upsertCanonical(canonicalUrl);
    syncStructuredData(structuredData);
  }, [canonical, description, image, keywords, path, robots, structuredData, title, type]);

  return null;
}