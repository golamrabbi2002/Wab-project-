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
    subtitle: 'উৎসব, জুম্মাহ ও অনুষ্ঠানের জন্য জ্যাকার্ড, সুতি, লিনেন ও এমব্রয়ডারি পাঞ্জাবি',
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
    subtitle: 'লাক্সারি সুইস লন, ডিজিটাল প্রিন্ট ও এমব্রয়ডারি থ্রি-পিস কালেকশন',
    badgeText: 'আরামদায়ক ব্রিদেবল ফেব্রিক',
    accentFrom: '#064e3b',
    accentTo: '#065f46',
    pillColor: '#6ee7b7',
    featuredIcon: '👗',
  },
  {
    slug: 'tops',
    categoryKey: 'Tops',
    titleBn: 'শার্ট ও টপস কালেকশন',
    titleEn: 'Tops',
    subtitle: 'স্মার্ট ফরমাল শার্ট, ক্যাজুয়াল লিনেন শার্ট, পোলো টি-শার্ট ও টপস',
    badgeText: 'প্রিমিয়াম টেইলারিং ফিটিং',
    accentFrom: '#1e3a8a',
    accentTo: '#1d4ed8',
    pillColor: '#93c5fd',
    featuredIcon: '👔',
  },
  {
    slug: 'bottoms',
    categoryKey: 'Bottoms',
    titleBn: 'প্যান্ট, চিনোস ও ডেনিম',
    titleEn: 'Bottoms',
    subtitle: 'স্ট্রেচ ডেনিম জিন্স, কমফোর্ট চিনোস, গ্যাবার্ডিন ও ফরমাল ট্রাউজার',
    badgeText: 'পারফেক্ট স্ট্রেচ কমফোর্ট',
    accentFrom: '#312e81',
    accentTo: '#4338ca',
    pillColor: '#a5b4fc',
    featuredIcon: '👖',
  },
  {
    slug: 'footwear',
    categoryKey: 'Footwear',
    titleBn: 'জুতা, স্নিকার্স ও ফুটওয়্যার',
    titleEn: 'Footwear',
    subtitle: 'হ্যান্ডক্রাফটেড লেদার লোফার, স্নিকার্স, অক্সফোর্ড ও আরামদায়ক স্যান্ডেল',
    badgeText: 'অ্যান্টি-স্লিপ ও কমফোর্ট সোল',
    accentFrom: '#451a03',
    accentTo: '#78350f',
    pillColor: '#fcd34d',
    featuredIcon: '👞',
  },
  {
    slug: 'beauty-cosmetics',
    categoryKey: 'Beauty & Cosmetics',
    titleBn: 'বিউটি, মেকআপ ও স্কিনকেয়ার',
    titleEn: 'Beauty & Cosmetics',
    subtitle: 'লিপস্টিক সেট, আইশ্যাডো, ভিটামিন-সি সিরাম, নাইট ক্রিম ও প্রিমিয়াম পারফিউম',
    badgeText: '১০০% আসল বিউটি প্রোডাক্ট',
    accentFrom: '#831843',
    accentTo: '#be185d',
    pillColor: '#fbcfe8',
    featuredIcon: '💄',
  },
  {
    slug: 'accessories',
    categoryKey: 'Accessories',
    titleBn: 'ঘড়ি, ওয়ালেট ও এক্সেসরিজ',
    titleEn: 'Accessories',
    subtitle: 'ক্রোনোগ্রাফ রিস্টওয়াচ, লেদার ওয়ালেট ও বেল্ট সেট, সানগ্লাস ও ট্রাভেল ব্যাগ',
    badgeText: 'প্রিমিয়াম গিফট বক্সসহ',
    accentFrom: '#18181b',
    accentTo: '#3f3f46',
    pillColor: '#fde68a',
    featuredIcon: '⌚',
  },
  {
    slug: 'kitchen-dining',
    categoryKey: 'Kitchen & Dining',
    titleBn: 'কিচেন, কুকওয়্যার ও ডাইনিং',
    titleEn: 'Kitchen & Dining',
    subtitle: 'গ্রানাইট নন-স্টিক ফ্রাই প্যান, ডিনার সেট, ইলেকট্রিক কেটলি ও আধুনিক কিচেন সামগ্রী',
    badgeText: 'ফুড-গ্রেড ও টেকসই মান',
    accentFrom: '#134e4a',
    accentTo: '#0f766e',
    pillColor: '#5eead4',
    featuredIcon: '🍳',
  },
  {
    slug: 'electronics-gadgets',
    categoryKey: 'Electronics & Gadgets',
    titleBn: 'গ্যাজেট ও টেক এক্সেসরিজ',
    titleEn: 'Electronics & Gadgets',
    subtitle: 'স্মার্টওয়াচ, ওয়্যারলেস ইয়ারবাড, ল্যাপটপ স্ট্যান্ড, কিবোর্ড ও এলইডি ডেস্ক ল্যাম্প',
    badgeText: '১ বছরের ওয়ারেন্টি সুবিধা',
    accentFrom: '#3b0764',
    accentTo: '#581c87',
    pillColor: '#d8b4fe',
    featuredIcon: '💻',
  },
  {
    slug: 'toys-kids',
    categoryKey: 'Toys & Kids',
    titleBn: 'শিশুদের খেলনা ও লার্নিং কিট',
    titleEn: 'Toys & Kids',
    subtitle: 'কাঠের মন্টেসরি ব্লক, ম্যাগনেটিক ড্রইং বোর্ড, সায়েন্স কিট ও নরম খেলনা',
    badgeText: 'নিরাপদ নন-টক্সিক উপাদান',
    accentFrom: '#0369a1',
    accentTo: '#0284c7',
    pillColor: '#bae6fd',
    featuredIcon: '🧸',
  },
  {
    slug: 'books-stationery',
    categoryKey: 'Books & Stationery',
    titleBn: 'বই, সাহিত্য ও স্টেশনারি',
    titleEn: 'Books & Stationery',
    subtitle: 'জনপ্রিয় বাংলা ও ইংরেজি বইয়ের সেট, এক্সিকিউটিভ লেদার ডায়েরি ও গিফট কলম',
    badgeText: 'অরিজিনাল প্রিন্ট ও বাইন্ডিং',
    accentFrom: '#713f12',
    accentTo: '#854d0e',
    pillColor: '#fef08a',
    featuredIcon: '📚',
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
    subtitle: 'বিসমিল্লাহ কালেকশনের সম্পূর্ণ ক্যাটালগ — ক্যাটাগরি, মূল্য ও সাইজ ফিল্টার করে অর্ডার করুন',
    badgeText: '১০০+ আসল মানের পণ্য',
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
  if (lower.includes('beauty') || lower.includes('cosmetic') || lower.includes('skincare') || lower.includes('makeup')) {
    return 'beauty-cosmetics';
  }
  if (lower.includes('kitchen') || lower.includes('dining') || lower.includes('household') || lower.includes('cookware')) {
    return 'kitchen-dining';
  }
  if (lower.includes('electron') || lower.includes('gadget') || lower.includes('tech') || lower.includes('laptop')) {
    return 'electronics-gadgets';
  }
  if (lower.includes('toy') || lower.includes('kid')) {
    return 'toys-kids';
  }
  if (lower.includes('book') || lower.includes('stationery')) {
    return 'books-stationery';
  }
  if (lower.includes('three-piece') || lower.includes('three piece')) return 'three-piece';

  const found = PREDEFINED_CATEGORIES.find(
    (c) => c.categoryKey.toLowerCase() === lower || c.slug === lower || c.titleEn.toLowerCase() === lower
  );
  if (found) return found.slug;

  return (
    lower
      .replace(/&/g, ' ')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') || 'all'
  );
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
    subtitle: `${rawName} ক্যাটাগরির সেরা ও বাছাইকৃত কালেকশন — ক্যাশ অন ডেলিভারিতে অর্ডার করুন।`,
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
  const predefinedSlugs = new Set(PREDEFINED_CATEGORIES.map((pc) => pc.slug));
  const customCats = Array.from(new Set(products.map((p) => p.category).filter(Boolean))).filter(
    (cat) => !predefinedSlugs.has(categoryToSlug(cat))
  );

  const combinedMetas: CategoryMeta[] = [
    ...PREDEFINED_CATEGORIES.filter((c) => c.slug !== 'all'),
    ...customCats.map((cat) => getCategoryMeta(cat, products)),
  ];

  // Guarantee unique category slugs across all cards and directory links
  const seenSlugs = new Set<string>();
  const uniqueMetas: CategoryMeta[] = [];
  for (const meta of combinedMetas) {
    if (meta.slug === 'all' || seenSlugs.has(meta.slug)) continue;
    seenSlugs.add(meta.slug);
    uniqueMetas.push(meta);
  }

  return uniqueMetas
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
