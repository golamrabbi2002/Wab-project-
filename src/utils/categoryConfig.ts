import { Product } from '../types';

export interface CategoryMeta {
  slug: string;
  categoryKey: string; // Actual category name, 'All', '__DEALS__', or '__BESTSELLERS__'
  titleBn: string;
  titleEn: string;
  subtitle: string;
  badgeText: string;
  accentFrom: string;
  accentTo: string;
  pillColor: string;
  featuredIcon: string;
}

export interface CategoryWithStats extends CategoryMeta {
  count: number;
  minPrice: number;
  thumbnail: string;
}

const PREDEFINED_CATEGORIES: CategoryMeta[] = [
  {
    slug: 'panjabi',
    categoryKey: 'Panjabi',
    titleBn: 'রয়্যাল পাঞ্জাবি কালেকশন',
    titleEn: 'Panjabi',
    subtitle: 'উৎসব, জুম্মাহ ও রাজকীয় অনুষ্ঠানের জন্য জ্যাকার্ড, কটন, লিনেন ও এমব্রয়ডারি পাঞ্জাবি',
    badgeText: '১০০% পিওর কটন ও জ্যাকার্ড',
    accentFrom: '#131921',
    accentTo: '#232f3e',
    pillColor: '#febd69',
    featuredIcon: '👑',
  },
  {
    slug: 'saree',
    categoryKey: 'Saree',
    titleBn: 'এক্সক্লুসিভ শাড়ি গ্যালারি',
    titleEn: 'Saree',
    subtitle: 'ঐতিহ্যবাহী জামদানি, মসলিন, কাতান, বেনারসি ও পিওর সিল্ক শাড়ির অনন্য সমাহার',
    badgeText: 'ম্যাচিং ব্লাউজ পিসসহ',
    accentFrom: '#581c2e',
    accentTo: '#881337',
    pillColor: '#fda4af',
    featuredIcon: '🥻',
  },
  {
    slug: 'three-piece',
    categoryKey: 'Three-Piece',
    titleBn: 'ডিজাইনার থ্রি-পিস',
    titleEn: 'Three-Piece',
    subtitle: 'লাক্সারি সুইস লন, ডিজিটাল প্রিন্ট ও গর্জিয়াস এমব্রয়ডারি থ্রি-পিস কালেকশন',
    badgeText: 'আরামদায়ক ব্রিদেবল ফেব্রিক',
    accentFrom: '#064e3b',
    accentTo: '#065f46',
    pillColor: '#6ee7b7',
    featuredIcon: '👗',
  },
  {
    slug: 'tops',
    categoryKey: 'Tops',
    titleBn: 'শার্ট, টি-শার্ট ও টপস',
    titleEn: 'Tops',
    subtitle: 'স্মার্ট ফরমাল শার্ট, ক্যাজুয়াল পোলো, কুর্তি ও আধুনিক টপস কালেকশন',
    badgeText: 'প্রিমিয়াম ফিটিং',
    accentFrom: '#1e3a8a',
    accentTo: '#1d4ed8',
    pillColor: '#93c5fd',
    featuredIcon: '👔',
  },
  {
    slug: 'bottoms',
    categoryKey: 'Bottoms',
    titleBn: 'প্যান্ট, চিনোস ও বটমস',
    titleEn: 'Bottoms',
    subtitle: 'স্ট্রেচ ডেনিম জিন্স, কমফোর্ট চিনোস, পায়জামা ও ফরমাল ট্রাউজার',
    badgeText: 'পারফেক্ট স্ট্রেচ কমফোর্ট',
    accentFrom: '#312e81',
    accentTo: '#4338ca',
    pillColor: '#a5b4fc',
    featuredIcon: '👖',
  },
  {
    slug: 'footwear',
    categoryKey: 'Footwear',
    titleBn: 'প্রিমিয়াম জুতা ও ফুটওয়্যার',
    titleEn: 'Footwear',
    subtitle: 'হ্যান্ডক্রাফটেড লেদার লোফার, স্নিকার্স, অক্সফোর্ড ও কমফোর্ট স্যান্ডেল',
    badgeText: 'অ্যান্টি-স্লিপ সোল',
    accentFrom: '#451a03',
    accentTo: '#78350f',
    pillColor: '#fcd34d',
    featuredIcon: '👞',
  },
  {
    slug: 'accessories',
    categoryKey: 'Accessories',
    titleBn: 'ঘড়ি, ব্যাগ ও এক্সেসরিজ',
    titleEn: 'Accessories',
    subtitle: 'লাক্সারি রিস্টওয়াচ, লেদার ওয়ালেট, সানগ্লাস, পারফিউম ও ট্রেন্ডি এক্সেসরিজ',
    badgeText: 'গিফট বক্সসহ',
    accentFrom: '#18181b',
    accentTo: '#3f3f46',
    pillColor: '#fde68a',
    featuredIcon: '⌚',
  },
  {
    slug: 'household-living',
    categoryKey: 'Household & Living',
    titleBn: 'গৃহস্থালি ও কিচেনওয়্যার',
    titleEn: 'Household & Living',
    subtitle: 'হেভি-ডিউটি বালতি, ডিনার সেট, কিচেন অ্যাপ্লায়েন্স ও আধুনিক হোম লিভিং পণ্য',
    badgeText: 'টেকসই ভার্জিন মেটেরিয়াল',
    accentFrom: '#134e4a',
    accentTo: '#0f766e',
    pillColor: '#5eead4',
    featuredIcon: '🏠',
  },
  {
    slug: 'deals',
    categoryKey: '__DEALS__',
    titleBn: 'আজকের সেরা ডিল ও ছাড়',
    titleEn: 'Flash Deals',
    subtitle: 'বিশেষ মূল্যে সীমিত সময়ের ডিসকাউন্ট অফার — সরাসরি ২০%-৪০% পর্যন্ত সাশ্রয়',
    badgeText: 'সর্বোচ্চ সাশ্রয়ী অফার',
    accentFrom: '#991b1b',
    accentTo: '#dc2626',
    pillColor: '#fecaca',
    featuredIcon: '🔥',
  },
  {
    slug: 'bestsellers',
    categoryKey: '__BESTSELLERS__',
    titleBn: 'বেস্টসেলার ও ট্রেন্ডিং',
    titleEn: 'Best Sellers',
    subtitle: 'ক্রেতাদের সর্বাধিক পছন্দের ও ৪.৮+ রেটিংপ্রাপ্ত শীর্ষ পণ্যসমূহ',
    badgeText: '#১ গ্রাহক পছন্দ',
    accentFrom: '#92400e',
    accentTo: '#b45309',
    pillColor: '#fde68a',
    featuredIcon: '⭐',
  },
  {
    slug: 'all',
    categoryKey: 'All',
    titleBn: 'সকল পণ্য সমাহার',
    titleEn: 'All Products',
    subtitle: 'বিসমিল্লাহ কালেকশনের সম্পূর্ণ ক্যাটালগ — ফিল্টার ও বাছাই করে বেছে নিন আপনার পছন্দের পণ্য',
    badgeText: '১০০+ ভেরিফাইড পণ্য',
    accentFrom: '#0f172a',
    accentTo: '#1e293b',
    pillColor: '#febd69',
    featuredIcon: '🛍️',
  },
];

export function categoryToSlug(categoryOrKey: string): string {
  const lower = (categoryOrKey || '').trim().toLowerCase();
  if (!lower || lower === 'all') return 'all';
  if (lower === '__deals__' || lower === 'deals') return 'deals';
  if (lower === '__bestsellers__' || lower === 'bestsellers' || lower === 'best sellers') return 'bestsellers';
  if (lower.includes('household')) return 'household-living';
  if (lower.includes('three-piece') || lower.includes('three piece')) return 'three-piece';

  const found = PREDEFINED_CATEGORIES.find(
    (c) => c.categoryKey.toLowerCase() === lower || c.slug === lower || c.titleEn.toLowerCase() === lower
  );
  if (found) return found.slug;

  return lower
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-') || 'all';
}

export function getCategoryMeta(slugOrKey: string, products: Product[] = []): CategoryMeta {
  const normalized = categoryToSlug(slugOrKey);
  const found = PREDEFINED_CATEGORIES.find((c) => c.slug === normalized);
  if (found) return found;

  // Dynamic fallback for any custom category created in Admin
  const matchingProd = products.find((p) => categoryToSlug(p.category) === normalized);
  const rawName = matchingProd?.category || slugOrKey;
  return {
    slug: normalized,
    categoryKey: rawName,
    titleBn: `${rawName} কালেকশন`,
    titleEn: rawName,
    subtitle: `${rawName} ক্যাটাগরির সেরা ও বাছাইকৃত প্রিমিয়াম কালেকশন — ক্যাশ অন ডেলিভারিতে অর্ডার করুন।`,
    badgeText: 'প্রিমিয়াম কোয়ালিটি',
    accentFrom: '#1f2937',
    accentTo: '#374151',
    pillColor: '#febd69',
    featuredIcon: '✨',
  };
}

export function filterProductsByCategoryMeta(products: Product[], meta: CategoryMeta): Product[] {
  if (meta.categoryKey === 'All') return products;
  if (meta.categoryKey === '__DEALS__') {
    return products.filter(
      (p) => (p.originalPrice && p.originalPrice > p.price) || p.badges?.includes('Sale') || p.badges?.includes('Hot Deal')
    );
  }
  if (meta.categoryKey === '__BESTSELLERS__') {
    return products.filter(
      (p) => p.badges?.includes('Bestseller') || p.badges?.includes('Trending') || (p.rating || 0) >= 4.8 || p.featured
    );
  }
  return products.filter(
    (p) =>
      p.category?.toLowerCase() === meta.categoryKey.toLowerCase() ||
      categoryToSlug(p.category) === meta.slug
  );
}

export function getAllCategoryCards(products: Product[]): CategoryWithStats[] {
  // Build base categories + any dynamically added admin categories
  const customCats = Array.from(new Set(products.map((p) => p.category).filter(Boolean))).filter(
    (cat) => !PREDEFINED_CATEGORIES.some((pc) => pc.categoryKey.toLowerCase() === cat.toLowerCase())
  );

  const metas: CategoryMeta[] = [
    ...PREDEFINED_CATEGORIES.filter((c) => c.slug !== 'all'),
    ...customCats.map((cat) => getCategoryMeta(cat, products)),
  ];

  return metas
    .map((meta) => {
      const catProducts = filterProductsByCategoryMeta(products, meta);
      const minPrice =
        catProducts.length > 0 ? Math.min(...catProducts.map((p) => p.price || 0)) : 0;
      const thumbnail = catProducts[0]?.image || '';
      return {
        ...meta,
        count: catProducts.length,
        minPrice,
        thumbnail,
      };
    })
    .filter((c) => c.count > 0);
}

export function parseCategorySlugFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname || '';
  const hash = window.location.hash || '';

  const pathMatch = pathname.match(/\/category\/([^/?#]+)/i);
  if (pathMatch && pathMatch[1]) {
    return decodeURIComponent(pathMatch[1]).toLowerCase();
  }

  const hashMatch = hash.match(/#?\/?category\/([^/?#]+)/i);
  if (hashMatch && hashMatch[1]) {
    return decodeURIComponent(hashMatch[1]).toLowerCase();
  }

  return null;
}
