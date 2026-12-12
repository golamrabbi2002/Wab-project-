import React, { useEffect, useMemo } from 'react';
import {
  getUniqueSeoKeywords,
  generateStoreJsonLd,
} from '../services/seoKeywords';
import { StoreConfig, Product } from '../types';
import { getAllCategoryCards } from '../utils/categoryConfig';

interface SeoDirectorySectionProps {
  config?: StoreConfig;
  products?: Product[];
}

/**
 * Dynamic Head Metadata, Canonical URL, OpenGraph, JSON-LD & Google-Compliant Directory Footer.
 * Avoids hidden display:none keyword stuffing (which search engines penalize) and renders
 * clean crawlable category links and authentic Bangladesh delivery information.
 */
export const SeoDirectorySection: React.FC<SeoDirectorySectionProps> = ({
  config,
  products = [],
}) => {
  const liveOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://bismillah-collection.netlify.app';
  const liveHost =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'bismillah-collection.netlify.app';
  const basePathname =
    typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname.replace(/\/+$/, '')
      : '';
  const liveUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : liveOrigin;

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
    const seoTitle = `Bismillah (বিসমিল্লাহ) — ${brand} Official Bangladesh Online Store`;
    const seoDesc =
      'Bismillah Collection (বিসমিল্লাহ কালেকশন) — প্রিমিয়াম পাঞ্জাবি, জামদানি ও কাতান শাড়ি, থ্রি-পিস, বিউটি ও কসমেটিকস, শার্ট, প্যান্ট, লেদার জুতা, ঘড়ি, কিচেনওয়্যার, গ্যাজেট, খেলনা ও বইয়ের বিশ্বস্ত অনলাইন স্টোর। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।';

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
        'Bismillah Collection BD',
        'Panjabi',
        'Saree',
        'Three-Piece',
        'Footwear',
        'Beauty & Cosmetics',
        'Accessories',
        'Kitchen & Dining',
        'Electronics & Gadgets',
        'Toys & Kids',
        'Books & Stationery',
        liveHost,
        ...getUniqueSeoKeywords().slice(0, 45),
      ].join(', ')
    );

    setMetaTag('property', 'og:url', liveUrl);
    setMetaTag('property', 'og:title', seoTitle);
    setMetaTag('property', 'og:description', seoDesc);
    setMetaTag('property', 'og:site_name', brand);

    setMetaTag('name', 'twitter:title', seoTitle);
    setMetaTag('name', 'twitter:description', seoDesc);

    // Inject/update clean Schema.org JSON-LD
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

  const categoryCards = useMemo(() => getAllCategoryCards(products), [products]);
  const basePrefix = basePathname && basePathname !== '/' ? `${liveOrigin}${basePathname}` : liveOrigin;

  return (
    <section
      aria-label="Bismillah Collection Store Directory"
      className="sr-only"
    >
      <div className="max-w-[1440px] mx-auto space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="text-neutral-200 font-semibold text-sm">
              {config?.brandName || 'Bismillah Collection'} — বিসমিল্লাহ কালেকশন বাংলাদেশ
            </h2>
            <p className="text-neutral-400 mt-0.5 leading-relaxed">
              সারা বাংলাদেশের ৬৪ জেলায় ক্যাশ অন ডেলিভারি ও ওপেন-বক্স পার্সেল চেক সুবিধাসহ পাঞ্জাবি, জামদানি ও কাতান শাড়ি, থ্রি-পিস, শার্ট, প্যান্ট, লেদার জুতা, ঘড়ি ও গৃহস্থালি সামগ্রী।
            </p>
          </div>
          <span className="text-[11px] text-neutral-500 whitespace-nowrap">
            {products.length} টি আসল পণ্য • {liveHost}
          </span>
        </div>

        <nav aria-label="Store Category Directory" className="flex flex-wrap gap-x-4 gap-y-2 pt-2 border-t border-neutral-800/80">
          <a
            href={`${basePrefix}/#/category/all`}
            className="text-neutral-300 hover:text-white transition-colors"
          >
            All Collections
          </a>
          {categoryCards.map((cat) => (
            <a
              key={cat.slug}
              href={`${basePrefix}/#/category/${cat.slug}`}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              {cat.titleEn} ({cat.titleBn})
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
};
