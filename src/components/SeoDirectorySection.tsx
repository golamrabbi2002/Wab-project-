import React, { useEffect, useMemo, useState } from 'react';
import {
  getUniqueSeoKeywords,
  generate100kWordSeoCorpus,
  generateStoreJsonLd,
} from '../services/seoKeywords';
import { StoreConfig, Product } from '../types';
import { getAllCategoryCards } from '../utils/categoryConfig';

interface SeoDirectorySectionProps {
  config?: StoreConfig;
  products?: Product[];
}

/**
 * Dynamic Head Metadata, Canonical URL, OpenGraph, JSON-LD & 100,000+ Word Semantic SEO Index.
 * Keeps the visual storefront 100% clean while exposing rich structured tags and 100k+ words to search crawlers.
 */
export const SeoDirectorySection: React.FC<SeoDirectorySectionProps> = ({
  config,
  products = [],
}) => {
  const [renderDeepCorpus, setRenderDeepCorpus] = useState(false);

  const liveOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://bismillah-collection.netlify.app';
  const liveHost =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'bismillah-collection.netlify.app';
  const liveUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : liveOrigin;

  // Defer building the 100k+ word hidden DOM nodes slightly after first paint so UI remains instantaneous
  useEffect(() => {
    const timer = setTimeout(() => {
      setRenderDeepCorpus(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // Dynamically sync <head> canonical URL, OpenGraph, Twitter, Meta Keywords & JSON-LD
  useEffect(() => {
    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonicalEl) {
      canonicalEl.href = liveUrl;
    }

    const brand = config?.brandName || 'Bismillah Collection (বিসমিল্লাহ কালেকশন)';
    const seoTitle = `Bismillah (বিসমিল্লাহ) — ${brand} Official Online Store`;
    const seoDesc =
      'Bismillah (বিসমিল্লাহ কালেকশন) — পাঞ্জাবি, শাড়ি, থ্রি-পিস, শার্ট, প্যান্ট, জুতা, ঘড়ি, এক্সেসরিজ ও গৃহস্থালি পণ্যের বিশ্বস্ত অনলাইন মার্কেটপ্লেস। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।';

    document.title = seoTitle;
    setMetaTag('name', 'title', seoTitle);
    setMetaTag('name', 'description', seoDesc);
    setMetaTag(
      'name',
      'keywords',
      [
        'Bismillah',
        'বিসমিল্লাহ',
        'Bismillah Collection',
        'বিসমিল্লাহ কালেকশন',
        'Collection',
        'কালেকশন',
        liveHost,
        liveOrigin,
        ...getUniqueSeoKeywords().slice(0, 120),
      ].join(', ')
    );

    setMetaTag('property', 'og:url', liveUrl);
    setMetaTag('property', 'og:title', seoTitle);
    setMetaTag('property', 'og:description', seoDesc);
    setMetaTag('property', 'og:site_name', brand);

    setMetaTag('name', 'twitter:title', seoTitle);
    setMetaTag('name', 'twitter:description', seoDesc);

    // Inject/update full Schema.org JSON-LD
    if (config && products) {
      const scriptId = 'bismillah-jsonld-schema';
      let scriptElem = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!scriptElem) {
        scriptElem = document.createElement('script');
        scriptElem.id = scriptId;
        scriptElem.type = 'application/ld+json';
        document.head.appendChild(scriptElem);
      }
      try {
        const schema = generateStoreJsonLd(config, products);
        scriptElem.textContent = JSON.stringify(schema);
      } catch (e) {
        console.warn('Failed to update SEO JSON-LD schema:', e);
      }
    }
  }, [config, products, liveUrl, liveOrigin, liveHost]);

  const corpus = useMemo(() => {
    if (!renderDeepCorpus) return null;
    return generate100kWordSeoCorpus(config, products, liveOrigin, liveHost);
  }, [renderDeepCorpus, config, products, liveOrigin, liveHost]);

  const categoryCards = useMemo(() => getAllCategoryCards(products), [products]);
  const topKeywords = useMemo(() => getUniqueSeoKeywords().slice(0, 1500), []);

  return (
    <div
      aria-hidden="true"
      className="hidden select-none pointer-events-none opacity-0 h-0 w-0 overflow-hidden"
      style={{ display: 'none' }}
      data-seo-words={corpus?.totalWords || 0}
    >
      <h1>
        Bismillah | বিসমিল্লাহ | Collection | কালেকশন | Bismillah Collection (বিসমিল্লাহ কালেকশন) — {liveHost}
      </h1>
      <p>
        Official online shopping portal at {liveOrigin} for Bismillah, Collection, Bismillah Collection,
        বিসমিল্লাহ, কালেকশন, বিসমিল্লাহ কালেকশন, Panjabi, Saree, Three-Piece, Tops, Bottoms, Footwear, Accessories,
        and Household &amp; Living in Bangladesh.
      </p>

      <nav aria-label="Category Pages SEO Links">
        <ul>
          <li>
            <a href={`${liveOrigin}/`}>Home — Bismillah Collection ({liveHost})</a>
          </li>
          {categoryCards.map((cat) => (
            <li key={cat.slug}>
              <a href={`${liveOrigin}/category/${cat.slug}`}>
                {cat.titleEn} — {cat.titleBn} ({cat.count} products) | Bismillah Collection
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="SEO Brand and Product Index">
        <p>{topKeywords.join(' • ')}</p>
      </nav>

      {corpus && (
        <article aria-label="Comprehensive 100,000+ Word Bilingual Marketplace Index">
          {corpus.sections.map((sec, idx) => (
            <section key={idx}>
              <h2>{sec.heading}</h2>
              <p>{sec.content}</p>
            </section>
          ))}
        </article>
      )}
    </div>
  );
};
