import React, { useState, useEffect, useRef } from 'react';
import { Product, StoreConfig, Customer } from '../types';
import {
  Search,
  ShoppingCart,
  User,
  MapPin,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Phone,
  ShieldCheck,
  Truck,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Check,
  Heart,
  Eye,
  Layers,
  ShoppingBag,
  ExternalLink,
  CreditCard,
  QrCode,
  Home
} from 'lucide-react';

import { CategoryPageView } from './CategoryPageView';
import { getAllCategoryCards, categoryToSlug } from '../utils/categoryConfig';

import kitchenImg from '../assets/images/kitchen_appliances_aesthetic_1794162224458.jpg';
import beautyImg from '../assets/images/beauty_cosmetics_flatlay_1794162241486.jpg';
import fashionImg from '../assets/images/fashion_sharp_wardrobe_1794162255103.jpg';
import laptopImg from '../assets/images/modern_laptop_gadget_1794162272491.jpg';
import toysImg from '../assets/images/toys_little_ones_1794162289501.jpg';
import booksImg from '../assets/images/discover_books_shelf_1794162307720.jpg';

interface AmazonStorefrontViewProps {
  products: Product[];
  config: StoreConfig;
  cartCount: number;
  wishlistCount: number;
  customer: Customer | null;
  selectedCategory: string;
  activeCategorySlug: string | null;
  onSelectCategory: (cat: string) => void;
  onNavigateHome: () => void;
  onNavigateCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenWishlist: () => void;
  onOpenOrderTracking: () => void;
  onOpenSizeGuide: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size?: string) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
  recentlyViewedProducts?: Product[];
  onOpenAiAssistant: () => void;
  onOpenPolicy?: (type: 'shipping' | 'returns' | 'privacy' | 'terms') => void;
  onSwitchTheme?: (theme: 'amazon' | 'classic') => void;
}

export const AmazonStorefrontView: React.FC<AmazonStorefrontViewProps> = ({
  products,
  config,
  cartCount,
  wishlistCount,
  customer,
  selectedCategory,
  activeCategorySlug,
  onSelectCategory,
  onNavigateHome,
  onNavigateCategory,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenAuth,
  onOpenWishlist,
  onOpenOrderTracking,
  onOpenSizeGuide,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  wishlist,
  recentlyViewedProducts = [],
  onOpenAiAssistant,
  onOpenPolicy,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const isCategoryOrSearchPage = activeCategorySlug !== null || searchQuery.trim().length > 0;
  const categoryCards = getAllCategoryCards(products);

  const categories = [
    'All',
    'Panjabi',
    'Saree',
    'Three-Piece',
    'Tops',
    'Bottoms',
    'Footwear',
    'Beauty & Cosmetics',
    'Accessories',
    'Kitchen & Dining',
    'Electronics & Gadgets',
    'Toys & Kids',
    'Books & Stationery',
  ];

  // Disjoint Home Showcase Picker so zero products repeat across cards and shelves
  const usedHomeIds = new Set<string>();
  const pickDisjoint = (pool: Product[], limit: number): Product[] => {
    const picked: Product[] = [];
    for (const item of pool) {
      if (picked.length >= limit) break;
      if (!usedHomeIds.has(item.id)) {
        usedHomeIds.add(item.id);
        picked.push(item);
      }
    }
    return picked;
  };

  const featuredPanjabis = pickDisjoint(
    products.filter((p) => (p.category || '').toLowerCase() === 'panjabi'),
    4
  );
  const featuredSarees = pickDisjoint(
    products.filter((p) => (p.category || '').toLowerCase() === 'saree'),
    4
  );
  const bestsellers = pickDisjoint(
    products.filter(
      (p) =>
        p.badges?.includes('Bestseller') &&
        !['panjabi', 'saree'].includes((p.category || '').toLowerCase())
    ),
    4
  );
  const budgetDeals = pickDisjoint(
    products.filter((p) => p.price <= 2500),
    4
  );
  const kitchenAndBeautyItems = pickDisjoint(
    products.filter((p) => {
      const cat = (p.category || '').toLowerCase();
      return cat === 'kitchen & dining' || cat === 'beauty & cosmetics';
    }),
    10
  );
  const trendingFestive = pickDisjoint(
    products.filter((p) =>
      ['footwear', 'three-piece', 'tops', 'accessories', 'electronics & gadgets', 'panjabi', 'saree'].includes(
        (p.category || '').toLowerCase()
      )
    ),
    10
  );
  const homeFeaturedHighlights = pickDisjoint(
    [
      ...products.filter((p) => p.featured || p.badges?.includes('Bestseller') || p.badges?.includes('Hot Deal')),
      ...products,
    ],
    8
  );

  const heroSlides = [
    {
      id: 'slide-kitchen',
      title: 'Shop kitchen\nmust-haves',
      bengaliTag: 'আধুনিক কিচেনওয়্যার, কুকওয়্যার ও ডাইনিং সেট',
      category: 'Kitchen & Dining',
      image: kitchenImg,
      bgColor: '#edf4f2',
      badge: 'Featured Deal',
    },
    {
      id: 'slide-beauty',
      title: 'Shop all\nthings beauty',
      bengaliTag: 'প্রিমিয়াম স্কিনকেয়ার, সিরাম ও মেকআপ কসমেটিকস',
      category: 'Beauty & Cosmetics',
      image: beautyImg,
      bgColor: '#fdf1ec',
      badge: 'Trending Now',
    },
    {
      id: 'slide-sharp',
      title: 'Start looking\nsharp',
      bengaliTag: 'অভিজাত রাজকীয় পাঞ্জাবি ও প্রিমিয়াম কালেকশন',
      category: 'Panjabi',
      image: fashionImg,
      bgColor: '#f6f3ee',
      badge: 'Best Sellers',
    },
    {
      id: 'slide-toys',
      title: 'Toys for\nlittle ones',
      bengaliTag: 'শিশুদের নিরাপদ খেলনা, পাজল ও লার্নিং কিট',
      category: 'Toys & Kids',
      image: toysImg,
      bgColor: '#ebf5fb',
      badge: 'Top Rated',
    },
    {
      id: 'slide-pc',
      title: 'Level up\nyour tech gear',
      bengaliTag: 'স্মার্টওয়াচ, ইয়ারবাড, ল্যাপটপ ও টেক এক্সেসরিজ',
      category: 'Electronics & Gadgets',
      image: laptopImg,
      bgColor: '#f3ecf9',
      badge: 'Hot Deal',
    },
    {
      id: 'slide-books',
      title: "Discover books\nyou can't put down",
      bengaliTag: 'সেরা উপন্যাস, ইসলামিক ও সাহিত্য বই এবং স্টেশনারি',
      category: 'Books & Stationery',
      image: booksImg,
      bgColor: '#fbf8f3',
      badge: 'Popular Reads',
    },
  ];

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const slideTimerRef = useRef<any>(null);
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCarouselTransform = () => {
    if (windowWidth < 640) {
      // Mobile peek mode: 84vw width card, 12px gap, 7vw left margin
      return `translateX(calc(7vw - ${activeSlideIdx} * (84vw + 12px)))`;
    } else if (windowWidth < 1024) {
      // Tablet peek mode: 68vw width card, 16px gap, 16vw peek margin
      return `translateX(calc(16vw - ${activeSlideIdx} * (68vw + 16px)))`;
    } else {
      // Desktop: centered full slide
      return `translateX(-${activeSlideIdx * 100}%)`;
    }
  };

  // Auto-slide forward smoothly
  useEffect(() => {
    slideTimerRef.current = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => {
      if (slideTimerRef.current) clearInterval(slideTimerRef.current);
    };
  }, [heroSlides.length]);

  const handleNextSlide = () => {
    if (slideTimerRef.current) clearInterval(slideTimerRef.current);
    setActiveSlideIdx((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrevSlide = () => {
    if (slideTimerRef.current) clearInterval(slideTimerRef.current);
    setActiveSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleAddToCartQuick = (p: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(p, p.sizes?.[0] || 'Standard');
    setJustAddedId(p.id);
    setTimeout(() => setJustAddedId(null), 1800);
  };

  return (
    <div className="min-h-screen bg-[#eaeded] text-[#0f1111] font-sans antialiased flex flex-col selection:bg-[#febd69] selection:text-[#111]">
      {/* ------------------------------------------------------------------ */}
      {/* TOP HEADER 1: AMAZON DARK NAV BAR (#131921) */}
      {/* ------------------------------------------------------------------ */}
      {/* ------------------------------------------------------------------ */}
      {/* TOP HEADER 1: AMAZON DARK NAV BAR (#131921) */}
      {/* ------------------------------------------------------------------ */}
      <header className="sticky top-0 z-40 bg-[#131921] text-white shadow-md w-full">
        {/* Row 1: Brand Logo + Desktop Search + Utilities (Login, Wishlist, Cart) */}
        <div className="max-w-[1500px] mx-auto px-2 sm:px-4 py-1.5 flex items-center justify-between gap-1 sm:gap-4 w-full">
          
          {/* Left: Brand Logo */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Brand Lockup -> Returns cleanly to Home Page */}
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 p-1 sm:px-2 sm:py-1 hover:border hover:border-white rounded transition-all text-left cursor-pointer"
              title="হোম পেজে যান"
            >
              {config.logoImage ? (
                <img src={config.logoImage} alt={config.brandName} className="h-6 sm:h-8 w-auto object-contain brightness-110" />
              ) : null}
              <div>
                <span className="font-black text-sm sm:text-lg tracking-wider text-white block leading-none">
                  {config.brandName || 'BISMILLAH'}
                  <span className="text-[#febd69] font-normal text-xs sm:text-sm">.bd</span>
                </span>
                <span className="text-[8px] sm:text-[9px] text-neutral-400 block tracking-tight truncate max-w-[110px] sm:max-w-none">
                  {config.tagline || 'অনলাইন মার্কেটপ্লেস'}
                </span>
              </div>
            </button>
          </div>

          {/* Delivery Location Widget (Amazon Desktop Style: Visible on large screens) */}
          <button
            onClick={onOpenOrderTracking}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 hover:border hover:border-white rounded text-left text-xs transition-all shrink-0"
            title="ডেলিভারি লোকেশন ও ট্র্যাকিং"
          >
            <MapPin className="w-4 h-4 text-[#febd69] shrink-0" />
            <div className="leading-tight">
              <span className="text-[10px] text-neutral-400 block">ডেলিভারি এলাকা</span>
              <span className="font-bold text-xs text-white block">সারা বাংলাদেশ (ক্যাশ অন)</span>
            </div>
          </button>

          {/* Center: Amazon Global Omnibar Search (DESKTOP & TABLET: Keeps Tablet & PC View Spacious) */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-2">
            <div className="flex items-center rounded-md overflow-hidden bg-white shadow-inner focus-within:ring-2 focus-within:ring-[#f90] w-full">
              {/* Category Dropdown inside Search Bar */}
              <select
                value={selectedCategory}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'All') {
                    onNavigateCategory('all');
                  } else {
                    onNavigateCategory(categoryToSlug(val));
                  }
                }}
                className="bg-[#e6e6e6] hover:bg-[#dadada] text-[#333] font-medium text-xs px-2 sm:px-3 py-2.5 border-r border-[#cdcdcd] focus:outline-none cursor-pointer hidden sm:block max-w-[120px]"
              >
                <option value="All">সকল বিভাগ</option>
                {categories.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Main Search Input */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="বিসমিল্লাহ কালেকশনে পাঞ্জাবি, শাড়ি, থ্রি-পিস ও যে কোনো পণ্য খুঁজুন..."
                className="flex-1 px-3 py-2 text-xs sm:text-sm text-[#111] placeholder:text-neutral-500 focus:outline-none min-w-0"
              />

              {/* Amazon Orange Search Submit Button */}
              <button
                type="button"
                className="bg-[#febd69] hover:bg-[#f3a847] text-[#111] px-4 py-2.5 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                title="Search"
              >
                <Search className="w-5 h-5 text-[#111]" />
              </button>
            </div>
          </div>

          {/* Right Utilities: Account, Orders, Wishlist, Cart */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">

            {/* Account & Lists */}
            <button
              onClick={onOpenAuth}
              className="px-1.5 sm:px-2 py-1 hover:border hover:border-white rounded text-left text-xs transition-all flex items-center gap-1"
              title="অ্যাকাউন্ট"
            >
              <div className="sm:hidden flex items-center gap-1 text-neutral-200">
                <User className="w-4 h-4 text-neutral-300" />
                <span className="text-[11px] font-bold text-white max-w-[55px] truncate">
                  {customer ? customer.name?.split(' ')[0] : 'লগইন'}
                </span>
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="text-[10px] text-neutral-400 block">
                  {customer ? `হ্যালো, ${customer.name?.split(' ')[0]}` : 'লগইন করুন'}
                </span>
                <span className="font-bold text-xs text-white flex items-center gap-0.5">
                  অ্যাকাউন্ট ও লিস্ট <ChevronDown className="w-3 h-3 text-neutral-400" />
                </span>
              </div>
            </button>

            {/* Orders & Tracking (Desktop) */}
            <button
              onClick={onOpenOrderTracking}
              className="hidden lg:block px-2 py-1 hover:border hover:border-white rounded text-left text-xs transition-all"
            >
              <span className="text-[10px] text-neutral-400 block">রিটার্ন ও</span>
              <span className="font-bold text-xs text-white block">অর্ডার সমূহ</span>
            </button>

            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              className="p-1.5 sm:px-2 sm:py-1 hover:border hover:border-white rounded text-left text-xs transition-all relative flex items-center"
              title="পছন্দের তালিকা"
            >
              <Heart className="w-5 h-5 text-neutral-300 hover:text-rose-400" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#f08804] text-[#111] font-bold text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-mono">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Amazon Yellow Cart */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-1 px-2 py-1 hover:border hover:border-white rounded transition-all text-xs cursor-pointer group"
              title="কার্ট"
            >
              <div className="relative">
                <ShoppingCart className="w-5 sm:w-6 h-5 sm:h-6 text-white group-hover:text-[#febd69] transition-colors" />
                <span className="absolute -top-1.5 left-2 sm:left-2.5 font-bold text-[11px] sm:text-xs text-[#f08804] font-mono">
                  {cartCount}
                </span>
              </div>
              <span className="font-bold text-xs text-white hidden sm:inline mt-2">কার্ট</span>
            </button>
          </div>
        </div>

        {/* Row 2 (MOBILE ONLY): Full-Width Amazon Mobile Search Omnibar */}
        <div className="md:hidden px-2.5 pb-2">
          <div className="flex items-center rounded-md overflow-hidden bg-white shadow-inner focus-within:ring-2 focus-within:ring-[#f90] w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="পাঞ্জাবি, শাড়ি, থ্রি-পিস ও যেকোনো পণ্য খুঁজুন..."
              className="flex-1 px-3 py-2 text-xs text-[#111] placeholder:text-neutral-500 focus:outline-none min-w-0"
            />
            <button
              type="button"
              className="bg-[#febd69] hover:bg-[#f3a847] text-[#111] px-3.5 py-2 transition-colors flex items-center justify-center cursor-pointer shrink-0"
              title="Search"
            >
              <Search className="w-4 h-4 text-[#111]" />
            </button>
          </div>
        </div>

        {/* Deliver to Bangladesh Sub-Strip (অর্ডার ও কুরিয়ার ট্র্যাকিং: Mobile & Tablet, lg:hidden) */}
        <button
          onClick={onOpenOrderTracking}
          className="w-full bg-[#37475a] hover:bg-[#485b73] text-white text-xs px-3 sm:px-6 py-2 flex items-center justify-between transition-colors cursor-pointer border-t border-neutral-700/60 lg:hidden"
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#febd69] shrink-0" />
            <span className="font-medium text-xs sm:text-sm text-neutral-100 flex items-center gap-1">
              Deliver to Bangladesh <ChevronDown className="w-3.5 h-3.5 text-neutral-300" />
            </span>
          </div>
          <span className="text-[11px] font-bold text-[#febd69] hidden xs:inline">
            সারা দেশে ক্যাশ অন ডেলিভারি
          </span>
        </button>

        {/* ------------------------------------------------------------------ */}
        {/* ৩ নম্বর সাব-মেনু: AMAZON SECONDARY STRIP (#232f3e) */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-[#232f3e] border-t border-neutral-700/60 text-white text-xs font-medium px-2 sm:px-4 py-1.5 overflow-x-auto no-scrollbar flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* All Departments Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex items-center gap-1 px-2 py-1 hover:border hover:border-white rounded font-bold text-white transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>সকল ক্যাটাগরি</span>
            </button>

            {/* Home Page Button */}
            <button
              onClick={onNavigateHome}
              className={`flex items-center gap-1 px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                !isCategoryOrSearchPage ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>হোম</span>
            </button>

            {/* Quick Links -> Each navigates to its own dedicated page */}
            <button
              onClick={() => onNavigateCategory('deals')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'deals' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Deals
            </button>
            <button
              onClick={onOpenWishlist}
              className="px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer text-neutral-200"
            >
              Lists
            </button>
            <button
              onClick={() => onNavigateCategory('bestsellers')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'bestsellers' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Best Sellers
            </button>
            <button
              onClick={() => onNavigateCategory('panjabi')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'panjabi' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Panjabi
            </button>
            <button
              onClick={() => onNavigateCategory('saree')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'saree' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Saree
            </button>
            <button
              onClick={() => onNavigateCategory('three-piece')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'three-piece' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Three-Piece
            </button>
            <button
              onClick={() => onNavigateCategory('tops')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'tops' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Tops
            </button>
            <button
              onClick={() => onNavigateCategory('footwear')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'footwear' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Footwear
            </button>
            <button
              onClick={() => onNavigateCategory('beauty-cosmetics')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'beauty-cosmetics' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Beauty & Cosmetics
            </button>
            <button
              onClick={() => onNavigateCategory('accessories')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'accessories' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Accessories
            </button>
            <button
              onClick={() => onNavigateCategory('kitchen-dining')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'kitchen-dining' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Kitchen & Dining
            </button>
            <button
              onClick={() => onNavigateCategory('electronics-gadgets')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'electronics-gadgets' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Gadgets
            </button>
            <button
              onClick={() => onNavigateCategory('toys-kids')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'toys-kids' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Toys
            </button>
            <button
              onClick={() => onNavigateCategory('books-stationery')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'books-stationery' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              Books
            </button>
            <button
              onClick={() => onNavigateCategory('all')}
              className={`px-2 py-1 hover:border hover:border-white rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeCategorySlug === 'all' ? 'bg-[#37475a] border border-white font-bold text-[#febd69]' : 'text-neutral-200'
              }`}
            >
              সকল পণ্য
            </button>

            <button
              onClick={onOpenOrderTracking}
              className="hidden lg:flex items-center gap-1 px-2 py-1 hover:border hover:border-white rounded text-neutral-200 hover:text-white whitespace-nowrap"
            >
              <Truck className="w-3.5 h-3.5 text-[#febd69]" />
              <span>কুরিয়ার ট্র্যাকিং</span>
            </button>

            <button
              onClick={onOpenSizeGuide}
              className="hidden xl:flex items-center gap-1 px-2 py-1 hover:border hover:border-white rounded text-neutral-200 hover:text-white whitespace-nowrap"
            >
              <span>সাইজ গাইড</span>
            </button>
          </div>

          {/* Right Strip Highlights */}
          <div className="flex items-center gap-3 shrink-0 text-[11px] text-[#febd69]">
            <span className="hidden md:inline font-bold">
              🚚 ৳{config.freeShippingThreshold || 3000}+ অর্ডারে সারা দেশে ফ্রি ডেলিভারি!
            </span>
            <button
              onClick={onOpenAiAssistant}
              className="flex items-center gap-1 px-2 py-0.5 bg-[#37475a] hover:bg-[#485b73] text-white rounded font-bold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#febd69]" />
              <span>এআই শপিং অ্যাসিস্ট্যান্ট</span>
            </button>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* VIEW SWITCH: DEDICATED CATEGORY PAGE OR HOME STOREFRONT SHOWCASE   */}
      {/* ------------------------------------------------------------------ */}
      {isCategoryOrSearchPage ? (
        <CategoryPageView
          categorySlug={activeCategorySlug || 'all'}
          products={products}
          config={config}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onNavigateHome={onNavigateHome}
          onNavigateCategory={onNavigateCategory}
          onQuickView={onQuickView}
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
          wishlist={wishlist}
          recentlyViewedProducts={recentlyViewedProducts}
          theme="amazon"
        />
      ) : (
        <>
      {/* ------------------------------------------------------------------ */}
      {/* AUTHENTIC MOBILE SLIDING CAROUSEL (PEEK CARDS MATCHING SCREENSHOTS) */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-[#eaeded] pb-2">
        <h1 className="sr-only">
          বিসমিল্লাহ কালেকশন (Bismillah Collection) — অফিশিয়াল বাংলাদেশ অনলাইন শপিং স্টোর
        </h1>

        {/* Sliding Rounded Cards Track with Left & Right Card Peeking */}
        <div className="w-full pt-2 sm:pt-3">
          <div className="relative group max-w-[1450px] mx-auto">
            
            {/* Desktop Left / Right Arrow Chevrons */}
            <button
              onClick={handlePrevSlide}
              className="hidden sm:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/90 hover:bg-white text-[#111] rounded-full shadow-lg border border-neutral-300 items-center justify-center transition-all opacity-80 hover:opacity-100 cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-6 h-6 text-[#111]" />
            </button>
            <button
              onClick={handleNextSlide}
              className="hidden sm:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/90 hover:bg-white text-[#111] rounded-full shadow-lg border border-neutral-300 items-center justify-center transition-all opacity-80 hover:opacity-100 cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-6 h-6 text-[#111]" />
            </button>

            {/* Mobile Peek & Desktop Slide Viewport */}
            <div
              className="w-full max-w-full overflow-hidden py-1"
              onTouchStart={(e) => {
                const touchDown = e.touches[0].clientX;
                (e.currentTarget as any)._touchDown = touchDown;
              }}
              onTouchEnd={(e) => {
                const touchDown = (e.currentTarget as any)._touchDown;
                if (!touchDown) return;
                const touchUp = e.changedTouches[0].clientX;
                const diff = touchDown - touchUp;
                if (diff > 45) {
                  handleNextSlide();
                } else if (diff < -45) {
                  handlePrevSlide();
                }
              }}
            >
              {/* Mobile uses peek translate, Tablet uses medium peek, Desktop centers cleanly */}
              <div
                className="flex transition-transform duration-500 ease-out will-change-transform"
                style={{
                  transform: getCarouselTransform(),
                }}
              >
                {heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="w-[84vw] sm:w-[68vw] lg:w-full max-w-[420px] sm:max-w-[560px] lg:max-w-none shrink-0 mr-3 sm:mr-4 lg:mr-0 lg:px-4"
                  >
                    <div
                      onClick={() => onNavigateCategory(categoryToSlug(slide.category))}
                      style={{ backgroundColor: slide.bgColor }}
                      className="relative rounded-2xl sm:rounded-3xl border border-neutral-200/90 shadow-sm overflow-hidden cursor-pointer group/card flex flex-col justify-between min-h-[460px] sm:min-h-[500px] lg:min-h-[520px] max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto transition-transform active:scale-[0.99]"
                    >
                      {/* Top Header on Card */}
                      <div className="p-5 sm:p-7 z-10">
                        <span className="inline-block px-2.5 py-0.5 bg-[#0f1111]/80 text-[#febd69] font-bold text-[10px] uppercase tracking-wider rounded-md mb-2 shadow-sm">
                          {slide.badge}
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0f1111] tracking-tight leading-[1.12] whitespace-pre-line mb-1">
                          {slide.title}
                        </h2>
                        <span className="text-xs sm:text-sm text-neutral-600 font-medium block">
                          {slide.bengaliTag}
                        </span>
                      </div>

                      {/* Image Frame */}
                      <div className="relative w-full aspect-[4/5] sm:aspect-[3/4] overflow-hidden flex items-end justify-center px-4 pb-2">
                        <img
                          src={slide.image}
                          alt={slide.title}
                          className="w-full h-full object-contain object-bottom drop-shadow-md group-hover/card:scale-103 transition-transform duration-300"
                          loading={idx === 0 ? 'eager' : 'lazy'}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Carousel Dot Indicators */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (slideTimerRef.current) clearInterval(slideTimerRef.current);
                    setActiveSlideIdx(i);
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeSlideIdx === i ? 'w-7 bg-[#007185]' : 'w-2 bg-neutral-400 hover:bg-neutral-600'
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* "Sign in for the best experience" card — visible to guests, hides automatically once logged in */}
          {!customer && (
            <div className="mt-4 mb-2 text-center max-w-md sm:max-w-lg mx-auto px-4 py-4 bg-white rounded-2xl border border-neutral-300 shadow-sm">
              <h3 className="font-extrabold text-lg sm:text-2xl text-[#0f1111] tracking-tight">
                Sign in for the best experience
              </h3>
              <p className="text-xs text-neutral-600 mt-1 max-w-sm mx-auto">
                আপনার পছন্দের পোশাক সহজে অর্ডার ও ডেলিভারি ট্র্যাক করতে নিরাপদে লগইন করুন
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-3 w-full max-w-sm mx-auto py-3 px-6 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] font-bold text-xs sm:text-sm rounded-full shadow-sm border border-[#fcd200] transition-all cursor-pointer block text-center"
              >
                Sign in securely
              </button>
            </div>
          )}
        </div>
      </section>

      {/* AMAZON 4-CARD SHOWCASE TILES (CLEAN FLOW WITHOUT COVERING SIGN-IN ON PC) */}
      {/* ------------------------------------------------------------------ */}
      <section className="mt-6 relative z-10 max-w-[1450px] mx-auto px-2.5 sm:px-6 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Festive Panjabi */}
          <div className="bg-white p-4 rounded-sm shadow-md border border-neutral-300 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0f1111] mb-2">
                প্রিমিয়াম পাঞ্জাবি কালেকশন
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {featuredPanjabis.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="cursor-pointer group flex flex-col relative"
                  >
                    <div className="aspect-square bg-neutral-100 rounded overflow-hidden border border-neutral-200 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <button
                        type="button"
                        onClick={(e) => handleAddToCartQuick(p, e)}
                        className="absolute bottom-1 right-1 p-1 sm:p-1.5 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] rounded-full shadow border border-[#fcd200] transition-transform active:scale-90"
                        title="কার্ট-এ যোগ করুন"
                      >
                        <ShoppingCart className="w-3 h-3 text-[#111]" />
                      </button>
                    </div>
                    <span className="text-[11px] text-neutral-700 line-clamp-1 mt-1">{p.title}</span>
                    <span className="text-[11px] font-bold text-[#b12704]">{config.currencySymbol || '৳'}{p.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => onNavigateCategory('panjabi')}
              className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline text-left mt-2 cursor-pointer"
            >
              পাঞ্জাবি পেজে যান →
            </button>
          </div>

          {/* Card 2: Exclusive Sarees */}
          <div className="bg-white p-4 rounded-sm shadow-md border border-neutral-300 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0f1111] mb-2">
                এক্সক্লুসিভ কাতান ও সিল্ক শাড়ি
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {featuredSarees.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="cursor-pointer group flex flex-col relative"
                  >
                    <div className="aspect-square bg-neutral-100 rounded overflow-hidden border border-neutral-200 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <button
                        type="button"
                        onClick={(e) => handleAddToCartQuick(p, e)}
                        className="absolute bottom-1 right-1 p-1 sm:p-1.5 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] rounded-full shadow border border-[#fcd200] transition-transform active:scale-90"
                        title="কার্ট-এ যোগ করুন"
                      >
                        <ShoppingCart className="w-3 h-3 text-[#111]" />
                      </button>
                    </div>
                    <span className="text-[11px] text-neutral-700 line-clamp-1 mt-1">{p.title}</span>
                    <span className="text-[11px] font-bold text-[#b12704]">{config.currencySymbol || '৳'}{p.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => onNavigateCategory('saree')}
              className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline text-left mt-2 cursor-pointer"
            >
              শাড়ি পেজে যান →
            </button>
          </div>

          {/* Card 3: Top Bestsellers */}
          <div className="bg-white p-4 rounded-sm shadow-md border border-neutral-300 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0f1111] mb-2 flex items-center gap-1.5">
                <span>বেস্টসেলার আইটেম</span>
                <span className="bg-[#febd69] text-[9px] font-bold text-[#111] px-1.5 py-0.5 rounded">#১ ট্রেন্ডিং</span>
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {bestsellers.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="cursor-pointer group flex flex-col relative"
                  >
                    <div className="aspect-square bg-neutral-100 rounded overflow-hidden border border-neutral-200 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <button
                        type="button"
                        onClick={(e) => handleAddToCartQuick(p, e)}
                        className="absolute bottom-1 right-1 p-1 sm:p-1.5 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] rounded-full shadow border border-[#fcd200] transition-transform active:scale-90"
                        title="কার্ট-এ যোগ করুন"
                      >
                        <ShoppingCart className="w-3 h-3 text-[#111]" />
                      </button>
                    </div>
                    <span className="text-[11px] text-neutral-700 line-clamp-1 mt-1">{p.title}</span>
                    <span className="text-[11px] font-bold text-[#b12704]">{config.currencySymbol || '৳'}{p.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => onNavigateCategory('bestsellers')}
              className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline text-left mt-2 cursor-pointer"
            >
              বেস্টসেলার পেজে যান →
            </button>
          </div>

          {/* Card 4: Under ৳2500 Budget Zone & COD */}
          <div className="bg-white p-4 rounded-sm shadow-md border border-neutral-300 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-[#0f1111] mb-1">
                সাশ্রয়ী বাজেট জোন (৳২৫০০ এর নিচে)
              </h3>
              <p className="text-[11px] text-neutral-500 mb-2">
                ১০০% ক্যাশ অন ডেলিভারি এবং পার্সেল দেখে নেওয়ার নিশ্চয়তা
              </p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {budgetDeals.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="cursor-pointer group flex flex-col relative"
                  >
                    <div className="aspect-square bg-neutral-100 rounded overflow-hidden border border-neutral-200 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <button
                        type="button"
                        onClick={(e) => handleAddToCartQuick(p, e)}
                        className="absolute bottom-1 right-1 p-1 sm:p-1.5 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-[#0f1111] rounded-full shadow border border-[#fcd200] transition-transform active:scale-90"
                        title="কার্ট-এ যোগ করুন"
                      >
                        <ShoppingCart className="w-3 h-3 text-[#111]" />
                      </button>
                    </div>
                    <span className="text-[11px] text-neutral-700 line-clamp-1 mt-1">{p.title}</span>
                    <span className="text-[11px] font-bold text-[#b12704]">{config.currencySymbol || '৳'}{p.price}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => onNavigateCategory('deals')}
              className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline text-left mt-2 cursor-pointer"
            >
              সব ডিল পেজে দেখুন →
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SMART CATEGORY PAGES HUB (EACH CATEGORY HAS ITS OWN DEDICATED PAGE) */}
      {/* ------------------------------------------------------------------ */}
      <section className="max-w-[1450px] mx-auto px-3 sm:px-6 pt-6 w-full">
        <div className="bg-white rounded-xl border border-neutral-300 shadow-sm p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base sm:text-xl font-extrabold text-[#0f1111] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#e47911]" />
                <span>ক্যাটাগরি অনুযায়ী আলাদা পেজ ব্রাউজ করুন</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                পছন্দের যেকোনো বিভাগে ক্লিক করে ফিল্টার, সাইজ ও তুলনা সুবিধাসহ আলাদা পেজে প্রবেশ করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateCategory('all')}
              className="px-4 py-2 bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] font-bold text-xs rounded-full border border-[#fcd200] shadow-xs cursor-pointer"
            >
              সকল পণ্য ({products.length}) →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {categoryCards.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onNavigateCategory(cat.slug)}
                className="group bg-neutral-50 hover:bg-white border border-neutral-200 hover:border-[#febd69] rounded-xl p-3 text-left flex flex-col justify-between transition-all hover:shadow-md cursor-pointer"
              >
                <div className="flex items-start gap-2.5">
                  {cat.thumbnail ? (
                    <div className="w-12 h-14 sm:w-14 sm:h-16 rounded-lg overflow-hidden bg-white border border-neutral-200 shrink-0">
                      <img
                        src={cat.thumbnail}
                        alt={cat.titleBn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-extrabold text-[#0f1111] group-hover:text-[#007185] block leading-snug line-clamp-2">
                      {cat.featuredIcon} {cat.titleEn}
                    </span>
                    <span className="text-[10px] text-neutral-500 block mt-0.5 line-clamp-1">
                      {cat.titleBn}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-neutral-200/80 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#b12704]">
                    {cat.count} টি পণ্য
                  </span>
                  <span className="text-[#007185] font-semibold group-hover:translate-x-0.5 transition-transform">
                    পেজ দেখুন →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* HORIZONTAL CAROUSEL SHELF 1: KITCHEN, DINING & BEAUTY */}
      {/* ------------------------------------------------------------------ */}
      {kitchenAndBeautyItems.length > 0 && (
        <section className="max-w-[1450px] mx-auto px-3 sm:px-6 pt-6 w-full">
          <div className="bg-white p-4 rounded-sm border border-neutral-300 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0f1111] flex items-center gap-2">
                  <span>কিচেন, কুকওয়্যার ও বিউটি কসমেটিকস সেরা ডিল</span>
                  <span className="text-[10px] bg-[#cc0c39] text-white px-2 py-0.5 font-bold rounded">
                    বিশেষ অফার
                  </span>
                </h3>
                <p className="text-xs text-neutral-500">
                  গ্রানাইট ফ্রাই প্যান, ডিনার সেট, ইলেকট্রিক কেটলি, স্কিনকেয়ার সিরাম ও প্রিমিয়াম মেকআপ
                </p>
              </div>
              <button
                onClick={() => onNavigateCategory('kitchen-dining')}
                className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline whitespace-nowrap cursor-pointer"
              >
                কিচেন ও ডাইনিং পেজে দেখুন →
              </button>
            </div>

            {/* Horizontal Scroll Track */}
            <div className="flex gap-3 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
              {kitchenAndBeautyItems.map((p) => {
                const isJustAdded = justAddedId === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="min-w-[170px] sm:min-w-[190px] max-w-[190px] bg-white border border-neutral-200 hover:border-neutral-400 p-2.5 rounded-sm flex flex-col justify-between cursor-pointer group transition-all shrink-0 hover:shadow-md"
                  >
                    <div>
                      <div className="aspect-square bg-neutral-100 rounded overflow-hidden mb-2">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                      <h4 className="text-xs font-semibold text-[#0f1111] line-clamp-2 leading-snug group-hover:text-[#007185]">
                        {p.title}
                      </h4>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-[#de7921]">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-2.5 h-2.5 fill-[#de7921]" />
                          ))}
                        </div>
                        <span className="text-neutral-500">({p.reviewsCount || 40})</span>
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-sm font-bold text-[#b12704]">
                          {config.currencySymbol || '৳'}{p.price}
                        </span>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <span className="text-[10px] text-neutral-400 line-through">
                            {config.currencySymbol || '৳'}{p.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleAddToCartQuick(p, e)}
                      className={`mt-2 w-full py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] border border-[#fcd200]'
                      }`}
                    >
                      {isJustAdded ? 'যুক্ত হয়েছে' : '+ কার্ট'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* HORIZONTAL CAROUSEL SHELF 2: TRENDING PANJABI & SAREE */}
      {/* ------------------------------------------------------------------ */}
      {trendingFestive.length > 0 && (
        <section className="max-w-[1450px] mx-auto px-3 sm:px-6 pt-4 w-full">
          <div className="bg-white p-4 rounded-sm border border-neutral-300 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0f1111] flex items-center gap-2">
                  <span>জনপ্রিয় ফ্যাশন, ফুটওয়্যার ও লাইফস্টাইল কালেকশন</span>
                  <span className="text-[10px] bg-[#febd69] text-[#111] px-2 py-0.5 font-bold rounded">
                    #১ ট্রেন্ডিং
                  </span>
                </h3>
                <p className="text-xs text-neutral-500">
                  থ্রি-পিস, লেদার লোফার, ঘড়ি, স্মার্ট গ্যাজেট ও শার্ট সমাহার
                </p>
              </div>
              <button
                onClick={() => onNavigateCategory('bestsellers')}
                className="text-xs font-semibold text-[#007185] hover:text-[#c7511f] hover:underline whitespace-nowrap cursor-pointer"
              >
                বেস্টসেলার পেজে দেখুন →
              </button>
            </div>

            {/* Horizontal Scroll Track */}
            <div className="flex gap-3 overflow-x-auto pb-2 scroll-smooth no-scrollbar">
              {trendingFestive.map((p) => {
                const isJustAdded = justAddedId === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => onQuickView(p)}
                    className="min-w-[170px] sm:min-w-[190px] max-w-[190px] bg-white border border-neutral-200 hover:border-neutral-400 p-2.5 rounded-sm flex flex-col justify-between cursor-pointer group transition-all shrink-0 hover:shadow-md"
                  >
                    <div>
                      <div className="aspect-[3/4] bg-neutral-100 rounded overflow-hidden mb-2">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                      <h4 className="text-xs font-semibold text-[#0f1111] line-clamp-2 leading-snug group-hover:text-[#007185]">
                        {p.title}
                      </h4>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-[#de7921]">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-2.5 h-2.5 fill-[#de7921]" />
                          ))}
                        </div>
                        <span className="text-neutral-500">({p.reviewsCount || 50})</span>
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-sm font-bold text-[#b12704]">
                          {config.currencySymbol || '৳'}{p.price}
                        </span>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <span className="text-[10px] text-neutral-400 line-through">
                            {config.currencySymbol || '৳'}{p.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleAddToCartQuick(p, e)}
                      className={`mt-2 w-full py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] border border-[#fcd200]'
                      }`}
                    >
                      {isJustAdded ? 'যুক্ত হয়েছে' : '+ কার্ট'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* HOME CURATED HIGHLIGHTS (COMPACT SHOWCASE + CTA TO FULL CATALOG PAGE) */}
      {/* ------------------------------------------------------------------ */}
      <main id="amazon-deals-grid" className="max-w-[1450px] mx-auto px-3 sm:px-6 py-8 w-full space-y-8">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-neutral-300 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0f1111] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#e47911]" />
                <span>হোমপেজ নির্বাচিত ফিচার্ড কালেকশন</span>
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                পুরো ক্যাটালগের সব পণ্য আলাদা আলাদা ক্যাটাগরি পেজে সুন্দরভাবে সাজানো রয়েছে
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateCategory('all')}
              className="text-xs font-bold text-[#007185] hover:text-[#c7511f] hover:underline cursor-pointer"
            >
              সম্পূর্ণ ক্যাটালগ পেজ ({products.length}) →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {homeFeaturedHighlights.map((p) => {
              const isWish = wishlist.includes(p.id);
              const isJustAdded = justAddedId === p.id;
              const discountPct = p.originalPrice && p.originalPrice > p.price
                ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                : null;

              return (
                <div
                  key={p.id}
                  onClick={() => onQuickView(p)}
                  className="bg-white border border-neutral-200 hover:border-neutral-400 hover:shadow-lg rounded-lg p-3 flex flex-col justify-between transition-all duration-200 cursor-pointer group relative select-none"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(p.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-neutral-100 text-neutral-400 hover:text-rose-500 shadow-sm border border-neutral-200 z-10 transition-colors"
                    title="উইশলিস্টে যোগ করুন"
                  >
                    <Heart className={`w-4 h-4 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>

                  {discountPct && (
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-[#cc0c39] text-white text-[10px] font-black rounded-sm shadow z-10">
                      -{discountPct}% ডিল
                    </span>
                  )}

                  <div>
                    <div className="aspect-[4/5] bg-neutral-100 rounded overflow-hidden mb-2.5 flex items-center justify-center">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>

                    <span className="text-[10px] font-bold text-[#007185] uppercase tracking-wide block">
                      {p.category}
                    </span>

                    <h4 className="text-xs sm:text-[13px] font-semibold text-[#0f1111] line-clamp-2 leading-snug group-hover:text-[#007185] transition-colors mt-0.5">
                      {p.title}
                    </h4>

                    <div className="flex items-center gap-1 mt-1 text-[11px]">
                      <div className="flex text-[#de7921]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-[#de7921]" />
                        ))}
                      </div>
                      <span className="text-[#007185] font-medium text-[10px]">
                        {p.reviewsCount || 48}
                      </span>
                    </div>

                    <div className="mt-1.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base sm:text-lg font-bold text-[#0f1111]">
                          {config.currencySymbol || '৳'}{p.price.toLocaleString('en-BD')}
                        </span>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <span className="text-[11px] text-neutral-500 line-through">
                            {config.currencySymbol || '৳'}{p.originalPrice.toLocaleString('en-BD')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 mt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={(e) => handleAddToCartQuick(p, e)}
                      className={`w-full py-1.5 px-2 rounded-full font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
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

          <div className="mt-6 pt-5 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#f7fafa] rounded-xl p-4">
            <div>
              <h4 className="font-extrabold text-sm sm:text-base text-[#0f1111]">
                সবগুলো ক্যাটাগরি ও ১০০+ পণ্য দেখতে চান?
              </h4>
              <p className="text-xs text-neutral-600 mt-0.5">
                মূল্য ফিল্টার, সাইজ ফিল্টার, পণ্যের তুলনা ও পেজিনেশনসহ সম্পূর্ণ ক্যাটালগ পেজ ব্রাউজ করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateCategory('all')}
              className="px-6 py-3 bg-[#131921] hover:bg-[#232f3e] text-[#febd69] font-extrabold text-xs sm:text-sm rounded-full shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              সম্পূর্ণ ক্যাটালগ পেজে যান →
            </button>
          </div>
        </div>

        {/* Recently Viewed Products on Home if user opened any */}
        {recentlyViewedProducts.length > 0 && (
          <div className="bg-white rounded-xl border border-neutral-300 p-4 sm:p-5 shadow-sm">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0f1111] mb-3">
              🕒 আপনার সম্প্রতি দেখা পণ্যসমূহ
            </h3>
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
                    {config.currencySymbol || '৳'}{p.price.toLocaleString('en-BD')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
        </>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* AMAZON FOOTER: BACK TO TOP + DARK STRIP */}
      {/* ------------------------------------------------------------------ */}
      <footer className="mt-auto bg-[#232f3e] text-white text-xs border-t border-neutral-700">
        {/* Back to top button */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-full py-3 bg-[#37475a] hover:bg-[#485b73] text-center text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          পৃষ্ঠার শীর্ষে ফিরে যান (Back to top)
        </button>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-neutral-300">
          <div>
            <h4 className="font-bold text-white mb-2 text-sm">আমাদের জানুন</h4>
            <ul className="space-y-1.5 text-neutral-400">
              <li>{config.brandName} পরিচিতি</li>
              <li>১০০% জেনুইন ফেব্রিক ও কোয়ালিটি গ্যারান্টি</li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('terms')}
                  className="hover:text-[#febd69] transition-colors cursor-pointer text-left"
                >
                  বিক্রয় ও ব্যবহারের শর্তাবলি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('privacy')}
                  className="hover:text-[#febd69] transition-colors cursor-pointer text-left"
                >
                  গ্রাহকের গোপনীয়তা ও নিরাপত্তা নীতি
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-2 text-sm">পেমেন্ট ও ডেলিভারি</h4>
            <ul className="space-y-1.5 text-neutral-400">
              <li>সারা বাংলাদেশে ক্যাশ অন ডেলিভারি</li>
              <li>বিকাশ / নগদ / রকেট পেমেন্ট</li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('shipping')}
                  className="hover:text-[#febd69] transition-colors cursor-pointer text-left"
                >
                  ঢাকা ও ৬৪ জেলা ডেলিভারি চার্জ ও সময়সূচি →
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('returns')}
                  className="hover:text-[#febd69] transition-colors cursor-pointer text-left"
                >
                  ৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ ও ওপেন-বক্স নীতি →
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-2 text-sm">সহায়তা ও যোগাযোগ</h4>
            <ul className="space-y-1.5 text-neutral-400">
              <li>হটলাইন: {config.contactPhone}</li>
              <li>ইমেইল: {config.contactEmail}</li>
              <li>ঠিকানা: {config.studioAddress}</li>
              <li className="pt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenOrderTracking}
                  className="px-2.5 py-1 bg-[#37475a] hover:bg-[#485b73] text-[#febd69] rounded text-[11px] font-bold cursor-pointer"
                >
                  📦 অর্ডার ট্র্যাক করুন
                </button>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="px-2.5 py-1 bg-[#37475a] hover:bg-[#485b73] text-white rounded text-[11px] font-bold cursor-pointer"
                >
                  📏 সাইজ গাইড
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-2 text-sm">নিরাপত্তা ও বিশ্বাসযোগ্যতা</h4>
            <ul className="space-y-1.5 text-neutral-400">
              <li>✓ ১০০% আসল ও যাচাইকৃত পণ্য</li>
              <li>✓ পার্সেল খুলে দেখে মূল্য পরিশোধের সুবিধা</li>
              <li>✓ ঢাকা সিটিতে ২৪-৪৮ ঘণ্টায় হোম ডেলিভারি</li>
              <li>✓ ৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ গ্যারান্টি</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-700/80 py-6 text-center text-[11px] text-neutral-400">
          <p>© 2026 {config.brandName}. সর্বস্বত্ব সংরক্ষিত • আধুনিক ই-কমার্স মার্কেটপ্লেস</p>
        </div>
      </footer>

      {/* ------------------------------------------------------------------ */}
      {/* MOBILE FULL DRAWER NAVIGATION */}
      {/* ------------------------------------------------------------------ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-full max-w-xs bg-white text-[#111] flex flex-col z-10 shadow-2xl h-full overflow-y-auto">
            {/* Drawer Header */}
            <div className="bg-[#232f3e] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-[#febd69]" />
                <span className="font-bold text-sm">
                  {customer ? `হ্যালো, ${customer.name}` : 'লগইন বা রেজিস্টার করুন'}
                </span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-white hover:text-[#febd69]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Department List */}
            <div className="p-4 space-y-4 text-xs">
              <div>
                <button
                  onClick={() => {
                    onNavigateHome();
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-2.5 rounded-lg font-bold flex items-center gap-2 mb-3 ${
                    !isCategoryOrSearchPage ? 'bg-[#eaeded] text-[#007185]' : 'text-[#0f1111] hover:bg-neutral-100'
                  }`}
                >
                  <Home className="w-4 h-4 text-[#e47911]" />
                  <span>হোম পেজ (Home)</span>
                </button>

                <h5 className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider mb-2">
                  প্রতিটি ক্যাটাগরির আলাদা পেজ
                </h5>
                <ul className="space-y-1">
                  {categories.map((cat) => {
                    const slug = categoryToSlug(cat);
                    const isActive = activeCategorySlug === slug;
                    return (
                      <li key={cat}>
                        <button
                          onClick={() => {
                            onNavigateCategory(slug);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full text-left py-2 px-2.5 rounded-lg hover:bg-neutral-100 font-medium flex items-center justify-between ${
                            isActive ? 'bg-[#eaeded] font-bold text-[#007185]' : 'text-[#0f1111]'
                          }`}
                        >
                          <span>{cat === 'All' ? 'সকল পণ্য (All Products)' : cat}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-neutral-200 pt-3 space-y-2">
                <button
                  onClick={() => {
                    onOpenOrderTracking();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-1.5 px-2 rounded hover:bg-neutral-100 font-medium text-[#0f1111] flex items-center gap-2"
                >
                  <Truck className="w-4 h-4 text-[#febd69]" />
                  <span>অর্ডার ট্র্যাকিং</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
