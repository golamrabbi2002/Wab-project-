import React, { useState, useMemo, useEffect } from 'react';
import { Product, StoreConfig } from '../types';
import {
  getCategoryMeta,
  filterProductsByCategoryMeta,
  getAllCategoryCards,
  categoryToSlug,
} from '../utils/categoryConfig';
import { ProductCompareModal } from './ProductCompareModal';
import {
  ArrowLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Search,
  Star,
  Heart,
  ShoppingCart,
  Check,
  LayoutGrid,
  List,
  Scale,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronLeft,
  Eye,
  Tag,
} from 'lucide-react';

interface CategoryPageViewProps {
  categorySlug: string; // 'panjabi', 'saree', 'deals', 'bestsellers', 'all', etc.
  products: Product[];
  config: StoreConfig;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigateHome: () => void;
  onNavigateCategory: (slug: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
  recentlyViewedProducts?: Product[];
  theme?: 'amazon' | 'classic';
}

export const CategoryPageView: React.FC<CategoryPageViewProps> = ({
  categorySlug,
  products,
  config,
  searchQuery,
  onSearchChange,
  onNavigateHome,
  onNavigateCategory,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  wishlist,
  recentlyViewedProducts = [],
  theme = 'amazon',
}) => {
  const meta = useMemo(() => getCategoryMeta(categorySlug, products), [categorySlug, products]);
  const allCategoryCards = useMemo(() => getAllCategoryCards(products), [products]);

  // Base products belonging to this category (or all products if searchQuery is global on 'all')
  const baseCategoryProducts = useMemo(() => {
    return filterProductsByCategoryMeta(products, meta);
  }, [products, meta]);

  // Dynamic Price ceiling for this category
  const categoryMaxPrice = useMemo(() => {
    if (baseCategoryProducts.length === 0) return 10000;
    return Math.max(...baseCategoryProducts.map((p) => p.price || 0), 1000);
  }, [baseCategoryProducts]);

  // Local Category Page Filter & Display States
  const [localSearch, setLocalSearch] = useState('');
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(categoryMaxPrice);
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [dealsOnly, setDealsOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'low-high' | 'high-low' | 'rating' | 'discount' | 'newest'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [itemsPerPage, setItemsPerPage] = useState<number>(12);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Compare feature state (up to 3 products)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Reset local filters when categorySlug changes
  useEffect(() => {
    setLocalSearch('');
    setSelectedSize('All');
    setInStockOnly(false);
    setDealsOnly(false);
    setMinRating(0);
    setCurrentPage(1);
    setMaxPriceFilter(categoryMaxPrice);
  }, [categorySlug, categoryMaxPrice]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [localSearch, searchQuery, maxPriceFilter, selectedSize, inStockOnly, dealsOnly, minRating, sortBy, itemsPerPage]);

  // Available sizes extracted specifically for this category
  const availableSizes = useMemo(() => {
    const sizeSet = new Set<string>();
    baseCategoryProducts.forEach((p) => {
      (p.sizes || []).forEach((s) => sizeSet.add(s));
    });
    return ['All', ...Array.from(sizeSet)];
  }, [baseCategoryProducts]);

  // Combined search filter (global header search + local in-category search)
  const effectiveSearch = (localSearch || searchQuery || '').trim();

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    return baseCategoryProducts
      .filter((p) => {
        if (effectiveSearch) {
          const rawQ = effectiveSearch.toLowerCase().trim();
          const cleanQ = rawQ
            .replace(/bismillah\s*collection/gi, '')
            .replace(/বিসমিল্লাহ\s*কালেকশন/gi, '')
            .replace(/bismillah/gi, '')
            .replace(/বিসমিল্লাহ/gi, '')
            .trim();

          if (cleanQ) {
            const matchTitle = (p.title || '').toLowerCase().includes(cleanQ);
            const matchSub = (p.subtitle || '').toLowerCase().includes(cleanQ);
            const matchCat = (p.category || '').toLowerCase().includes(cleanQ);
            const matchDesc = (p.description || '').toLowerCase().includes(cleanQ);
            const matchMat = (p.material || '').toLowerCase().includes(cleanQ);
            if (!matchTitle && !matchSub && !matchCat && !matchDesc && !matchMat) return false;
          }
        }

        if (p.price > maxPriceFilter) return false;
        if (selectedSize !== 'All' && !(p.sizes || []).includes(selectedSize)) return false;
        if (inStockOnly && p.stock <= 0) return false;
        if (dealsOnly && !(p.originalPrice && p.originalPrice > p.price)) return false;
        if (minRating > 0 && (p.rating || 5) < minRating) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'low-high') return a.price - b.price;
        if (sortBy === 'high-low') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 5) - (a.rating || 5);
        if (sortBy === 'discount') {
          const discA = a.originalPrice && a.originalPrice > a.price ? (a.originalPrice - a.price) / a.originalPrice : 0;
          const discB = b.originalPrice && b.originalPrice > b.price ? (b.originalPrice - b.price) / b.originalPrice : 0;
          return discB - discA;
        }
        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [baseCategoryProducts, effectiveSearch, maxPriceFilter, selectedSize, inStockOnly, dealsOnly, minRating, sortBy]);

  // Pagination slice
  const totalPages = itemsPerPage >= 999 ? 1 : Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    if (itemsPerPage >= 999) return filteredProducts;
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Category metrics for Hero Header
  const minCategoryPrice = useMemo(() => {
    if (baseCategoryProducts.length === 0) return 0;
    return Math.min(...baseCategoryProducts.map((p) => p.price || 0));
  }, [baseCategoryProducts]);

  const avgCategoryRating = useMemo(() => {
    if (baseCategoryProducts.length === 0) return '4.9';
    const avg = baseCategoryProducts.reduce((sum, p) => sum + (p.rating || 4.8), 0) / baseCategoryProducts.length;
    return avg.toFixed(1);
  }, [baseCategoryProducts]);

  const activeFilterCount =
    (localSearch ? 1 : 0) +
    (maxPriceFilter < categoryMaxPrice ? 1 : 0) +
    (selectedSize !== 'All' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (dealsOnly ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  const resetAllFilters = () => {
    setLocalSearch('');
    setMaxPriceFilter(categoryMaxPrice);
    setSelectedSize('All');
    setInStockOnly(false);
    setDealsOnly(false);
    setMinRating(0);
    if (searchQuery) onSearchChange('');
  };

  const handleQuickAdd = (p: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(p, p.sizes?.[0] || 'Standard');
    setJustAddedId(p.id);
    setTimeout(() => setJustAddedId(null), 1800);
  };

  const toggleCompare = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const compareProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const otherCategories = useMemo(
    () => allCategoryCards.filter((c) => c.slug !== meta.slug).slice(0, 4),
    [allCategoryCards, meta.slug]
  );

  const currency = config.currencySymbol || '৳';

  // Reusable Sidebar Filter Content (Desktop + Mobile Drawer)
  const renderFilterSidebar = () => (
    <div className="space-y-5 text-xs">
      {/* Search inside category */}
      <div>
        <label className="font-bold text-[#0f1111] block mb-2">এই ক্যাটাগরিতে খুঁজুন</label>
        <div className="relative">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={`${meta.titleEn}-এ সার্চ করুন...`}
            className="w-full pl-8 pr-7 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs text-[#111] focus:outline-none focus:ring-2 focus:ring-[#febd69]"
          />
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              className="absolute right-2 top-2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Price Filter */}
      <div className="pt-4 border-t border-neutral-200">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-[#0f1111]">সর্বোচ্চ মূল্যসীমা</span>
          <span className="font-extrabold text-[#b12704]">
            {currency}{maxPriceFilter.toLocaleString('en-BD')}
          </span>
        </div>
        <input
          type="range"
          min={Math.min(500, categoryMaxPrice)}
          max={categoryMaxPrice}
          step={50}
          value={maxPriceFilter}
          onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
          className="w-full accent-[#e47911] cursor-pointer"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[1000, 2500, 5000].filter((v) => v <= categoryMaxPrice).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setMaxPriceFilter(preset)}
              className={`px-2 py-1 rounded border text-[11px] font-medium cursor-pointer transition-colors ${
                maxPriceFilter === preset
                  ? 'bg-[#131921] text-white border-[#131921]'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              {currency}{preset.toLocaleString('en-BD')}-এর নিচে
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMaxPriceFilter(categoryMaxPrice)}
            className={`px-2 py-1 rounded border text-[11px] font-medium cursor-pointer transition-colors ${
              maxPriceFilter === categoryMaxPrice
                ? 'bg-[#131921] text-white border-[#131921]'
                : 'bg-neutral-50 text-neutral-700 border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            সব দাম
          </button>
        </div>
      </div>

      {/* Dynamic Sizes Filter */}
      {availableSizes.length > 1 && (
        <div className="pt-4 border-t border-neutral-200">
          <span className="font-bold text-[#0f1111] block mb-2">সাইজ / মাপ বাছাই করুন</span>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-all cursor-pointer ${
                  selectedSize === sz
                    ? 'bg-[#febd69] text-[#111] border-[#e47911] font-bold shadow-xs'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500'
                }`}
              >
                {sz === 'All' ? 'সকল সাইজ' : sz}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Toggles */}
      <div className="pt-4 border-t border-neutral-200 space-y-2.5">
        <span className="font-bold text-[#0f1111] block">বিশেষ ফিল্টার</span>
        <label className="flex items-center gap-2 cursor-pointer select-none text-neutral-700 hover:text-neutral-950">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#e47911] rounded cursor-pointer"
          />
          <span>শুধু স্টকে থাকা পণ্য</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer select-none text-neutral-700 hover:text-neutral-950">
          <input
            type="checkbox"
            checked={dealsOnly}
            onChange={(e) => setDealsOnly(e.target.checked)}
            className="w-4 h-4 accent-[#e47911] rounded cursor-pointer"
          />
          <span>বিশেষ ডিসকাউন্ট / ছাড়</span>
        </label>
      </div>

      {/* Rating Filter */}
      <div className="pt-4 border-t border-neutral-200 space-y-1.5">
        <span className="font-bold text-[#0f1111] block mb-1.5">কাস্টমার রেটিং</span>
        {[4.8, 4.5, 0].map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => setMinRating(rate)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
              minRating === rate
                ? 'bg-amber-50 border border-[#febd69] font-bold text-[#0f1111]'
                : 'hover:bg-neutral-100 text-neutral-700'
            }`}
          >
            <span className="flex items-center gap-1">
              {rate > 0 ? (
                <>
                  <Star className="w-3.5 h-3.5 fill-[#de7921] text-[#de7921]" />
                  <span>{rate}+ স্টার ও তার বেশি</span>
                </>
              ) : (
                <span>সকল রেটিং</span>
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Reset Filters */}
      {(activeFilterCount > 0 || searchQuery) && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold rounded-lg border border-neutral-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>সব ফিল্টার রিসেট করুন</span>
        </button>
      )}
    </div>
  );

  return (
    <div className={`w-full ${theme === 'classic' ? 'bg-[#faf9f6]' : 'bg-[#eaeded]'} pb-12`}>
      {/* ------------------------------------------------------------------ */}
      {/* 1. BREADCRUMB & BACK TO HOME STRIP */}
      {/* ------------------------------------------------------------------ */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-[1450px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav className="flex items-center gap-1.5 text-neutral-600 flex-wrap">
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-semibold text-[#007185] hover:text-[#c7511f] hover:underline cursor-pointer"
            >
              হোম (Home)
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <button
              type="button"
              onClick={() => onNavigateCategory('all')}
              className="hover:text-[#007185] cursor-pointer"
            >
              ক্যাটাগরি
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span className="font-bold text-[#0f1111]">
              {searchQuery ? `"${searchQuery}" সার্চ ফলাফল` : `${meta.titleBn} (${meta.titleEn})`}
            </span>
          </nav>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-[#0f1111] font-bold rounded-full border border-neutral-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>হোম পেজে ফিরুন</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. DEDICATED CATEGORY HERO BANNER */}
      {/* ------------------------------------------------------------------ */}
      <section
        style={{
          background: `linear-gradient(135deg, ${meta.accentFrom} 0%, ${meta.accentTo} 100%)`,
        }}
        className="text-white border-b border-neutral-800/30"
      >
        <div className="max-w-[1450px] mx-auto px-4 sm:px-6 py-6 sm:py-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ backgroundColor: meta.pillColor }}
                className="text-[#111] text-[10px] sm:text-xs font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm"
              >
                {meta.featuredIcon} {meta.badgeText}
              </span>
              <span className="text-[11px] bg-white/15 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-md font-medium">
                প্রতিটি ক্যাটাগরির নিজস্ব পেজ
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              {searchQuery ? `🔍 "${searchQuery}" — অনুসন্ধান ফলাফল` : meta.titleBn}
            </h1>

            <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
              {searchQuery
                ? `${meta.titleBn} ক্যাটাগরিতে আপনার অনুসন্ধান অনুযায়ী ${filteredProducts.length} টি পণ্য পাওয়া গেছে।`
                : meta.subtitle}
            </p>
          </div>

          {/* Live Category Metrics Pills */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 shrink-0">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3 text-center">
              <span className="text-[10px] text-neutral-300 block">মোট পণ্য</span>
              <span className="text-base sm:text-xl font-black text-[#febd69]">
                {baseCategoryProducts.length} টি
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3 text-center">
              <span className="text-[10px] text-neutral-300 block">শুরু মাত্র</span>
              <span className="text-base sm:text-xl font-black text-white">
                {currency}{minCategoryPrice.toLocaleString('en-BD')}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3 text-center">
              <span className="text-[10px] text-neutral-300 block">গড় রেটিং</span>
              <span className="text-base sm:text-xl font-black text-emerald-300">
                ★ {avgCategoryRating}
              </span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* 3. QUICK CATEGORY SWITCHER STRIP (SWITCH TO ANY DEDICATED PAGE) */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-black/25 border-t border-white/10">
          <div className="max-w-[1450px] mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onNavigateCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                meta.slug === 'all'
                  ? 'bg-[#febd69] text-[#111] shadow'
                  : 'bg-white/10 text-neutral-200 hover:bg-white/20'
              }`}
            >
              <span>🛍️ সকল পণ্য</span>
              <span className="opacity-80 text-[10px]">({products.length})</span>
            </button>

            {allCategoryCards.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onNavigateCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  meta.slug === cat.slug
                    ? 'bg-[#febd69] text-[#111] shadow'
                    : 'bg-white/10 text-neutral-200 hover:bg-white/20'
                }`}
              >
                <span>{cat.featuredIcon} {cat.titleEn}</span>
                <span className="opacity-80 text-[10px]">({cat.count})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. MAIN CATEGORY WORKSPACE: FILTER SIDEBAR + PRODUCT LISTING */}
      {/* ------------------------------------------------------------------ */}
      <div className="max-w-[1450px] mx-auto px-3 sm:px-6 pt-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Desktop Smart Filter Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-xl border border-neutral-300 shadow-sm p-4 sticky top-24">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
              <h2 className="font-extrabold text-sm text-[#0f1111] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#e47911]" />
                <span>স্মার্ট ফিল্টার</span>
              </h2>
              {activeFilterCount > 0 && (
                <span className="bg-[#febd69] text-[#111] font-bold text-[10px] px-2 py-0.5 rounded-full">
                  {activeFilterCount} সক্রিয়
                </span>
              )}
            </div>
            {renderFilterSidebar()}
          </aside>

          {/* Right Main Content Column */}
          <div className="flex-1 min-w-0 w-full">
            
            {/* Toolbar: Filter Drawer Trigger (Mobile/Tablet) + Count + View Toggle + Sort */}
            <div className="bg-white p-3 sm:p-4 rounded-xl border border-neutral-300 shadow-sm mb-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {/* Mobile & Tablet Filter Button */}
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f0f2f2] hover:bg-[#e3e6e6] border border-[#d5d9d9] rounded-lg text-xs font-bold text-[#0f1111] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#e47911]" />
                    <span>ফিল্টার</span>
                    {activeFilterCount > 0 && (
                      <span className="bg-[#febd69] text-[#111] text-[10px] px-1.5 rounded-full font-black">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <span className="text-xs sm:text-sm font-bold text-[#0f1111]">
                    {filteredProducts.length} টি পণ্য পাওয়া গেছে
                  </span>
                </div>

                {/* Controls: View Mode + Items Per Page + Sort */}
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  {/* Grid / List View Mode */}
                  <div className="flex items-center bg-neutral-100 rounded-lg p-0.5 border border-neutral-300">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                        viewMode === 'grid' ? 'bg-white text-[#111] shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
                      }`}
                      title="গ্রিড ভিউ"
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                        viewMode === 'list' ? 'bg-white text-[#111] shadow-xs' : 'text-neutral-500 hover:text-neutral-800'
                      }`}
                      title="লিস্ট ভিউ"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Items per page */}
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="hidden sm:block bg-[#f0f2f2] border border-[#d5d9d9] rounded-lg px-2.5 py-1.5 text-xs text-[#0f1111] font-medium cursor-pointer focus:outline-none"
                    title="প্রতি পেজে পণ্য"
                  >
                    <option value={12}>১২টি / পেজ</option>
                    <option value={24}>২৪টি / পেজ</option>
                    <option value={999}>সব একসাথে</option>
                  </select>

                  {/* Sort Select */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#f0f2f2] hover:bg-[#e3e6e6] border border-[#d5d9d9] rounded-lg px-3 py-1.5 text-xs text-[#0f1111] font-semibold focus:ring-1 focus:ring-[#f90] focus:outline-none cursor-pointer"
                  >
                    <option value="featured">বাছাই: ফিচার্ড</option>
                    <option value="low-high">মূল্য: কম থেকে বেশি</option>
                    <option value="high-low">মূল্য: বেশি থেকে কম</option>
                    <option value="discount">সর্বোচ্চ ছাড় (%)</option>
                    <option value="rating">সেরা কাস্টমার রেটিং</option>
                    <option value="newest">নতুন কালেকশন</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Chips */}
              {(activeFilterCount > 0 || searchQuery) && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100 text-[11px]">
                  <span className="text-neutral-500 font-medium">সক্রিয় ফিল্টার:</span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-[#febd69] text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>সার্চ: "{searchQuery}"</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {localSearch && (
                    <button
                      type="button"
                      onClick={() => setLocalSearch('')}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-neutral-100 border border-neutral-300 text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>"{localSearch}"</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {selectedSize !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setSelectedSize('All')}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-neutral-100 border border-neutral-300 text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>সাইজ: {selectedSize}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {maxPriceFilter < categoryMaxPrice && (
                    <button
                      type="button"
                      onClick={() => setMaxPriceFilter(categoryMaxPrice)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-neutral-100 border border-neutral-300 text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>≤ {currency}{maxPriceFilter.toLocaleString('en-BD')}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {inStockOnly && (
                    <button
                      type="button"
                      onClick={() => setInStockOnly(false)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-neutral-100 border border-neutral-300 text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>স্টকে আছে</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {dealsOnly && (
                    <button
                      type="button"
                      onClick={() => setDealsOnly(false)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-neutral-100 border border-neutral-300 text-[#0f1111] rounded-full font-semibold cursor-pointer"
                    >
                      <span>ডিসকাউন্ট অফার</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-[#007185] hover:underline font-bold ml-auto cursor-pointer"
                  >
                    সব ক্লিয়ার করুন
                  </button>
                </div>
              )}
            </div>

            {/* Empty State */}
            {paginatedProducts.length === 0 ? (
              <div className="bg-white rounded-xl border border-neutral-300 p-10 text-center space-y-3 shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 flex items-center justify-center text-2xl">
                  🔍
                </div>
                <h3 className="text-lg font-extrabold text-[#0f1111]">
                  এই ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto">
                  আপনার নির্বাচিত মূল্য, সাইজ বা সার্চ শব্দ পরিবর্তন করে আবার চেষ্টা করুন অথবা সব ক্যাটাগরিতে খুঁজুন।
                </p>
                <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-5 py-2.5 bg-[#ffd814] hover:bg-[#f7ca00] text-[#111] font-bold text-xs rounded-full border border-[#fcd200] cursor-pointer"
                  >
                    ফিল্টার রিসেট করুন
                  </button>
                  {meta.slug !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onNavigateCategory('all')}
                      className="px-5 py-2.5 bg-[#131921] hover:bg-[#232f3e] text-white font-bold text-xs rounded-full cursor-pointer"
                    >
                      সকল পণ্যে খুঁজুন
                    </button>
                  )}
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW */
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {paginatedProducts.map((p) => {
                  const isWish = wishlist.includes(p.id);
                  const isJustAdded = justAddedId === p.id;
                  const isCompared = compareIds.includes(p.id);
                  const discountPct =
                    p.originalPrice && p.originalPrice > p.price
                      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                      : null;

                  return (
                    <div
                      key={p.id}
                      onClick={() => onQuickView(p)}
                      className="bg-white border border-neutral-200 hover:border-neutral-400 hover:shadow-lg rounded-lg p-3 flex flex-col justify-between transition-all duration-200 cursor-pointer group relative select-none"
                    >
                      {/* Top Right Actions: Wishlist & Compare */}
                      <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(p.id);
                          }}
                          className="p-1.5 rounded-full bg-white/95 hover:bg-neutral-100 text-neutral-500 hover:text-rose-500 shadow-sm border border-neutral-200 transition-colors cursor-pointer"
                          title="উইশলিস্টে যোগ করুন"
                        >
                          <Heart className={`w-4 h-4 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleCompare(p.id, e)}
                          className={`p-1.5 rounded-full shadow-sm border transition-colors cursor-pointer ${
                            isCompared
                              ? 'bg-[#131921] text-[#febd69] border-[#131921]'
                              : 'bg-white/95 hover:bg-neutral-100 text-neutral-500 hover:text-[#111] border-neutral-200'
                          }`}
                          title="তুলনা করুন (Compare)"
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Discount Badge */}
                      {discountPct && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#cc0c39] text-white text-[10px] font-black rounded shadow z-10">
                          -{discountPct}% ডিল
                        </span>
                      )}

                      <div>
                        <div className="aspect-[4/5] bg-neutral-100 rounded-md overflow-hidden mb-2.5 relative">
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>

                        <h4 className="text-xs sm:text-[13px] font-semibold text-[#0f1111] line-clamp-2 leading-snug group-hover:text-[#007185] transition-colors">
                          {p.title}
                        </h4>

                        <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-1">
                          {p.subtitle || p.category}
                        </p>

                        {/* Rating */}
                        <div className="flex items-center gap-1 mt-1 text-[11px]">
                          <div className="flex text-[#de7921]">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-[#de7921]" />
                            ))}
                          </div>
                          <span className="text-[#007185] font-medium text-[10px]">
                            ({p.reviewsCount || 48})
                          </span>
                        </div>

                        {/* Price */}
                        <div className="mt-1.5">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-base sm:text-lg font-extrabold text-[#0f1111]">
                              {currency}{p.price.toLocaleString('en-BD')}
                            </span>
                            {p.originalPrice && p.originalPrice > p.price && (
                              <span className="text-[11px] text-neutral-500 line-through">
                                {currency}{p.originalPrice.toLocaleString('en-BD')}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-emerald-700 font-bold block">
                            ✓ ক্যাশ অন ডেলিভারি
                          </span>
                        </div>
                      </div>

                      <div className="pt-2.5 mt-2 border-t border-neutral-100">
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(p, e)}
                          className={`w-full py-2 px-2 rounded-full font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                            isJustAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] border border-[#fcd200]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" />
                              <span>যুক্ত হয়েছে</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">কার্ট-এ যোগ করুন</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW (Detailed Modern Horizontal Cards) */
              <div className="space-y-3">
                {paginatedProducts.map((p) => {
                  const isWish = wishlist.includes(p.id);
                  const isJustAdded = justAddedId === p.id;
                  const isCompared = compareIds.includes(p.id);
                  const discountPct =
                    p.originalPrice && p.originalPrice > p.price
                      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                      : null;

                  return (
                    <div
                      key={p.id}
                      onClick={() => onQuickView(p)}
                      className="bg-white border border-neutral-200 hover:border-neutral-400 hover:shadow-md rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row gap-4 cursor-pointer group transition-all"
                    >
                      <div className="relative w-full sm:w-44 aspect-[4/5] sm:aspect-square bg-neutral-100 rounded-lg overflow-hidden shrink-0">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        {discountPct && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#cc0c39] text-white text-[10px] font-black rounded shadow">
                            -{discountPct}%
                          </span>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm sm:text-base font-bold text-[#0f1111] group-hover:text-[#007185]">
                              {p.title}
                            </h4>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => toggleCompare(p.id, e)}
                                className={`px-2 py-1 rounded-md border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                                  isCompared
                                    ? 'bg-[#131921] text-[#febd69] border-[#131921]'
                                    : 'bg-neutral-50 text-neutral-600 border-neutral-300 hover:bg-neutral-100'
                                }`}
                              >
                                <Scale className="w-3 h-3" />
                                <span className="hidden sm:inline">{isCompared ? 'তুলনায় যুক্ত' : 'তুলনা'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleWishlist(p.id);
                                }}
                                className="p-1.5 rounded-full border border-neutral-200 hover:bg-neutral-100 cursor-pointer"
                              >
                                <Heart className={`w-4 h-4 ${isWish ? 'fill-rose-500 text-rose-500' : 'text-neutral-400'}`} />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-neutral-500 mt-0.5">{p.subtitle}</p>
                          <p className="text-xs text-neutral-700 mt-2 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px]">
                            <span className="inline-flex items-center gap-1 text-[#de7921] font-bold">
                              <Star className="w-3.5 h-3.5 fill-[#de7921]" /> {p.rating || 4.8} ({p.reviewsCount || 48})
                            </span>
                            <span className="text-neutral-300">•</span>
                            <span className="text-neutral-600">সাইজ: {(p.sizes || []).slice(0, 4).join(', ')}</span>
                            <span className="text-neutral-300">•</span>
                            <span className="text-emerald-700 font-bold">ক্যাশ অন ডেলিভারি</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-extrabold text-[#b12704]">
                              {currency}{p.price.toLocaleString('en-BD')}
                            </span>
                            {p.originalPrice && p.originalPrice > p.price && (
                              <span className="text-xs text-neutral-400 line-through">
                                {currency}{p.originalPrice.toLocaleString('en-BD')}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickView(p);
                              }}
                              className="px-3.5 py-2 rounded-full border border-neutral-300 hover:bg-neutral-100 text-xs font-bold text-[#0f1111] flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>বিস্তারিত</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(p, e)}
                              className={`px-5 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer ${
                                isJustAdded
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] border border-[#fcd200]'
                              }`}
                            >
                              {isJustAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                              <span>{isJustAdded ? 'যুক্ত হয়েছে' : 'কার্ট-এ যোগ করুন'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Bar */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                  className="px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs font-bold text-[#0f1111] hover:bg-neutral-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">আগের পেজ</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-[#131921] text-[#febd69] border-[#131921] shadow-sm'
                        : 'bg-white text-[#0f1111] border-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                  className="px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs font-bold text-[#0f1111] hover:bg-neutral-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <span className="hidden sm:inline">পরের পেজ</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* 5. RECENTLY VIEWED PRODUCTS SHELF (IF ANY) */}
        {/* ------------------------------------------------------------------ */}
        {recentlyViewedProducts.length > 0 && (
          <section className="mt-10 bg-white rounded-xl border border-neutral-300 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#0f1111] flex items-center gap-2">
                <span>🕒 আপনার সম্প্রতি দেখা পণ্যসমূহ</span>
              </h3>
              <span className="text-[11px] text-neutral-500">
                {recentlyViewedProducts.length} টি আইটেম
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {recentlyViewedProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onQuickView(p)}
                  className="min-w-[140px] max-w-[155px] bg-neutral-50 hover:bg-white border border-neutral-200 hover:border-neutral-400 rounded-lg p-2 cursor-pointer shrink-0 transition-all"
                >
                  <div className="aspect-square rounded overflow-hidden bg-white mb-1.5">
                    <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[11px] font-semibold text-[#0f1111] line-clamp-1">{p.title}</p>
                  <p className="text-xs font-bold text-[#b12704] mt-0.5">
                    {currency}{p.price.toLocaleString('en-BD')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 6. EXPLORE OTHER CATEGORY PAGES */}
        {/* ------------------------------------------------------------------ */}
        {otherCategories.length > 0 && (
          <section className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base sm:text-lg font-extrabold text-[#0f1111] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#e47911]" />
                <span>অন্যান্য ক্যাটাগরি পেজগুলো ঘুরে দেখুন</span>
              </h3>
              <button
                type="button"
                onClick={onNavigateHome}
                className="text-xs font-bold text-[#007185] hover:underline cursor-pointer"
              >
                হোমে ফিরে যান →
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {otherCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => onNavigateCategory(cat.slug)}
                  className="bg-white hover:bg-neutral-50 border border-neutral-300 hover:border-[#febd69] rounded-xl p-3 text-left flex items-center gap-3 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                >
                  {cat.thumbnail ? (
                    <img
                      src={cat.thumbnail}
                      alt={cat.titleBn}
                      className="w-12 h-14 object-cover rounded-lg border border-neutral-200 shrink-0 group-hover:scale-105 transition-transform"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-extrabold text-[#0f1111] block truncate group-hover:text-[#007185]">
                      {cat.featuredIcon} {cat.titleEn}
                    </span>
                    <span className="text-[11px] text-neutral-500 block truncate">
                      {cat.count} টি পণ্য • {currency}{cat.minPrice}+
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-[#007185] shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Store Guarantees Bar */}
        <section className="mt-8 bg-white rounded-xl border border-neutral-300 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-[#e47911] rounded-xl">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-[#0f1111] block">সারা দেশে দ্রুত ডেলিভারি</span>
              <span className="text-neutral-500">৳{config.freeShippingThreshold || 3000}+ অর্ডারে ফ্রি ডেলিভারি</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-[#0f1111] block">১০০% ওপেন বক্স ক্যাশ অন ডেলিভারি</span>
              <span className="text-neutral-500">ডেলিভারিম্যানের সামনে পণ্য দেখে মূল্য পরিশোধ</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-[#0f1111] block">৭ দিনের সহজ সাইজ এক্সচেঞ্জ</span>
              <span className="text-neutral-500">সকল প্রিমিয়াম কালেকশনে ঝামেলামুক্ত এক্সচেঞ্জ</span>
            </div>
          </div>
        </section>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* MOBILE & TABLET FILTER SLIDE-OVER DRAWER */}
      {/* ------------------------------------------------------------------ */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-white h-full z-10 shadow-2xl flex flex-col">
            <div className="bg-[#131921] text-white px-4 py-3.5 flex items-center justify-between">
              <span className="font-bold text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#febd69]" />
                <span>ফিল্টার ({meta.titleEn})</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{renderFilterSidebar()}</div>
            <div className="p-3 border-t border-neutral-200 bg-neutral-50">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 bg-[#ffd814] hover:bg-[#f7ca00] text-[#111] font-bold text-xs rounded-full border border-[#fcd200] cursor-pointer"
              >
                {filteredProducts.length} টি পণ্য দেখুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* FLOATING PRODUCT COMPARE BAR */}
      {/* ------------------------------------------------------------------ */}
      {compareProducts.length > 0 && (
        <div className="fixed bottom-4 left-4 z-40 bg-[#131921] text-white border border-[#febd69]/60 rounded-2xl shadow-2xl px-4 py-2.5 flex items-center gap-3 animate-fadeIn max-w-[calc(100vw-2rem)]">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#febd69] shrink-0" />
            <span className="text-xs font-bold whitespace-nowrap">
              তুলনা: {compareProducts.length}/৩
            </span>
          </div>
          <div className="flex -space-x-2">
            {compareProducts.map((cp) => (
              <img
                key={cp.id}
                src={cp.image}
                alt={cp.title}
                className="w-8 h-8 rounded-full object-cover border-2 border-[#febd69]"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsCompareModalOpen(true)}
            className="px-3 py-1.5 bg-[#febd69] hover:bg-[#f3a847] text-[#111] font-extrabold text-[11px] rounded-full cursor-pointer whitespace-nowrap"
          >
            তুলনা দেখুন →
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="p-1 text-neutral-400 hover:text-white cursor-pointer"
            title="তুলনা বাতিল"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Side-by-side Compare Modal */}
      <ProductCompareModal
        products={compareProducts}
        config={config}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemoveProduct={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id);
            if (next.length === 0) setIsCompareModalOpen(false);
            return next;
          });
        }}
        onAddToCart={onAddToCart}
        onQuickView={onQuickView}
      />
    </div>
  );
};
