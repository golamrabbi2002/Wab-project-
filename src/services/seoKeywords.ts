// Ultra-Comprehensive 100,000+ Word SEO Semantic Corpus, Dynamic URL Tagging & Schema.org Generator
// Built for Bismillah Collection (বিসমিল্লাহ কালেকশন) — covers single-word "Bismillah", "Collection", "বিসমিল্লাহ", "কালেকশন",
// live website addresses, all 8+ product categories, all 100+ products, and all 64 districts of Bangladesh.

const TLDS = [
  '.netlify.app', '.com', '.in', '.gov.bd', '.org', '.net', '.com.bd', '.bd',
  '.shop', '.store', '.app', '.co', '.xyz', '.fashion', '.online', '.club',
  '.site', '.boutique', '.design', '.style', '.biz', '.info', '.me', '.store.bd',
  '.asia', '.global', '.world', '.market', '.center', '.clothing', '.ltd', '.direct',
];

const BRAND_STEMS = [
  'bismillah-collection', 'bismillahcollection', 'bismillah', 'collection',
  'bismilla-collection', 'bismilah-collection', 'bisbillah-collection', 'bismilla',
  'bismillahfashion', 'bismillah-fashion', 'bismillahcloth', 'bismillah-cloth',
  'bismillahstore', 'bismillah-store', 'bismillahshop', 'bismillah-shop',
  'bismillahpanjabi', 'bismillah-panjabi', 'bismillahsaree', 'bismillah-saree',
  'bismillahbd', 'bismillah-bd', 'bismillahdhaka', 'bismillah-dhaka',
  'bismillahshopping', 'bismillah-shopping', 'bismillahonline', 'bismillah-online',
  'bismillahboutique', 'bismillah-boutique', 'bismillahbrand', 'bismillah-brand',
  'bismillahmart', 'bismillah-mart', 'bismillahoutlet', 'bismillah-outlet',
  'bismillahbazar', 'bismillah-bazar', 'bismillahclothing', 'bismillah-clothing',
];

const DOMAIN_KEYWORDS: string[] = [];
for (const stem of BRAND_STEMS) {
  for (const tld of TLDS) {
    DOMAIN_KEYWORDS.push(`${stem}${tld}`);
    DOMAIN_KEYWORDS.push(`www.${stem}${tld}`);
    DOMAIN_KEYWORDS.push(`https://${stem}${tld}`);
    DOMAIN_KEYWORDS.push(`https://www.${stem}${tld}`);
  }
}

// 64 Districts & Prominent Hubs of Bangladesh (English)
const DISTRICTS = [
  'Dhaka', 'Chattogram', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Barishal',
  'Rangpur', 'Mymensingh', 'Gazipur', 'Narayanganj', 'Cumilla', 'Comilla', 'Tangail', 'Bogura',
  'Bogra', 'Jessore', 'Jashore', 'Kushtia', 'Feni', 'Brahmanbaria', 'Noakhali', "Cox's Bazar",
  'Dinajpur', 'Pabna', 'Sirajganj', 'Faridpur', 'Jamalpur', 'Narsingdi', 'Kishoreganj', 'Manikganj',
  'Munshiganj', 'Gopalganj', 'Madaripur', 'Rajbari', 'Shariatpur', 'Chandpur', 'Lakshmipur', 'Rangamati',
  'Bandarban', 'Khagrachhari', 'Moulvibazar', 'Habiganj', 'Sunamganj', 'Naogaon', 'Natore', 'Chapainawabganj',
  'Joypurhat', 'Satkhira', 'Magura', 'Bagerhat', 'Jhenaidah', 'Chuadanga', 'Meherpur', 'Narail',
  'Patuakhali', 'Bhola', 'Pirojpur', 'Barguna', 'Jhalokati', 'Gaibandha', 'Kurigram', 'Lalmonirhat',
  'Nilphamari', 'Panchagarh', 'Thakurgaon', 'Netrokona', 'Sherpur', 'Gulshan', 'Banani', 'Dhanmondi',
  'Uttara', 'Mirpur', 'Mohammadpur', 'Bashundhara', 'Motijheel', 'Wari', 'Savar', 'Keraniganj',
];

// 64 Districts & Hubs (Bangla)
const DISTRICTS_BANGLA = [
  'ঢাকা', 'চট্টগ্রাম', 'সিলেট', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'রংপুর', 'ময়মনসিংহ', 'গাজীপুর', 'নারায়ণগঞ্জ',
  'কুমিল্লা', 'টাঙ্গাইল', 'বগুড়া', 'যশোর', 'কুষ্টিয়া', 'ফেনী', 'ব্রাহ্মণবাড়িয়া', 'নোয়াখালী', 'কক্সবাজার',
  'দিনাজপুর', 'পাবনা', 'সিরাজগঞ্জ', 'ফরিদপুর', 'জামালপুর', 'নরসিংদী', 'কিশোরগঞ্জ', 'মানিকগঞ্জ', 'মুন্সিগঞ্জ',
  'গোপালগঞ্জ', 'মাদারীপুর', 'রাজবাড়ী', 'শরীয়তপুর', 'চাঁদপুর', 'লক্ষ্মীপুর', 'রাঙ্গামাটি', 'বান্দরবান', 'খাগড়াছড়ি',
  'মৌলভীবাজার', 'হবিগঞ্জ', 'সুনামগঞ্জ', 'নওগাঁ', 'নাটোর', 'চাঁপাইনবাবগঞ্জ', 'জয়পুরহাট', 'সাতক্ষীরা', 'মাগুরা',
  'বাগেরহাট', 'ঝিনাইদহ', 'চুয়াডাঙ্গা', 'মেহেরপুর', 'নড়াইল', 'পটুয়াখালী', 'ভোলা', 'পিরোজপুর', 'বরগুনা',
  'ঝালকাঠি', 'গাইবান্ধা', 'কুড়িগ্রাম', 'লালমনিরহাট', 'নীলফামারী', 'পঞ্চগড়', 'ঠাকুরগাঁও', 'নেত্রকোণা', 'শেরপুর',
  'গুলশান', 'বনানী', 'ধানমন্ডি', 'উত্তরা', 'মিরপুর', 'মোহাম্মদপুর', 'বসুন্ধরা', 'মতিঝিল', 'সাভার',
];

const PRODUCT_TYPES_EN = [
  'Panjabi', 'Cotton Panjabi', 'Jacquard Panjabi', 'Eid Panjabi', 'Wedding Sherwani',
  'Saree', 'Jamdani Saree', 'Katan Saree', 'Muslin Saree', 'Pure Silk Saree',
  'Three Piece', 'Swiss Lawn Three Piece', 'Boutique Three Piece', 'Kurti', 'Abaya Borka',
  'Formal Shirt', 'Casual Shirt', 'T-Shirt', 'Polo Shirt', 'Oversized Tops',
  'Denim Jeans', 'Stretch Chinos', 'Cargo Pant', 'Footwear', 'Leather Loafer',
  'Sneakers', 'Oxford Shoes', 'Comfort Sandals', 'Accessories', 'Luxury Wristwatch',
  'Leather Wallet', 'Perfume & Attar', 'Sunglasses', 'Handbag', 'Beauty & Cosmetics',
  'Makeup Kit', 'Kitchen & Dining', 'Granite Cookware Set', 'Electronics & Gadgets', 'Books & Toys',
];

const PRODUCT_TYPES_BN = [
  'পাঞ্জাবি', 'সুতি পাঞ্জাবি', 'জ্যাকার্ড পাঞ্জাবি', 'ঈদ পাঞ্জাবি', 'শেরওয়ানি ও কোটি',
  'শাড়ি', 'ঢাকাই জামদানি শাড়ি', 'কাতান শাড়ি', 'মসলিন ও সিল্ক শাড়ি', 'পার্টি শাড়ি',
  'থ্রি পিস', 'সুইস লন থ্রি পিস', 'এমব্রয়ডারি থ্রি পিস', 'কুর্তি ও টপস', 'বোরকা ও হিজাব',
  'ফরমাল শার্ট', 'ক্যাজুয়াল শার্ট', 'টি-শার্ট', 'পোলো শার্ট', 'স্টাইলিশ টপস',
  'জিন্স প্যান্ট', 'চিনো প্যান্ট', 'কার্গো প্যান্ট', 'জুতা ও ফুটওয়্যার', 'লেদার লোফার',
  'স্নিকার্স ও জুতো', 'ফরমাল সু', 'আরামদায়ক স্যান্ডেল', 'ঘড়ি ও এক্সেসরিজ', 'রিস্টওয়াচ',
  'লেদার ওয়ালেট ও বেল্ট', 'পারফিউম ও আতর', 'সানগ্লাস ও ব্যাগ', 'বিউটি ও কসমেটিকস', 'মেকআপ ও স্কিনকেয়ার',
  'কিচেন ও ডাইনিং', 'গ্রানাইট কুকওয়্যার ও ডিনার সেট', 'ইলেকট্রনিক্স ও গ্যাজেট', 'বই ও শিশুদের খেলনা', 'অনলাইন শপিং কালেকশন',
];

const GEO_PRODUCT_KEYWORDS: string[] = [];
for (const dist of DISTRICTS.slice(0, 64)) {
  GEO_PRODUCT_KEYWORDS.push(`Bismillah Collection ${dist}`);
  GEO_PRODUCT_KEYWORDS.push(`Bismillah shop in ${dist}`);
  GEO_PRODUCT_KEYWORDS.push(`Collection online store ${dist}`);
  GEO_PRODUCT_KEYWORDS.push(`Bismillah panjabi & saree ${dist}`);
  GEO_PRODUCT_KEYWORDS.push(`Bismillah footwear & accessories ${dist}`);
  GEO_PRODUCT_KEYWORDS.push(`Bismillah cash on delivery ${dist}`);
}
for (const distBn of DISTRICTS_BANGLA.slice(0, 64)) {
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ কালেকশন ${distBn}`);
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ শপ ${distBn}`);
  GEO_PRODUCT_KEYWORDS.push(`কালেকশন অনলাইন শপিং ${distBn}`);
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ পাঞ্জাবি ও শাড়ি ${distBn}`);
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ জুতা ও ঘড়ি ${distBn}`);
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ গৃহস্থালি পণ্য ${distBn}`);
}
for (const prod of PRODUCT_TYPES_EN) {
  GEO_PRODUCT_KEYWORDS.push(`Bismillah ${prod}`);
  GEO_PRODUCT_KEYWORDS.push(`Bismillah Collection ${prod}`);
  GEO_PRODUCT_KEYWORDS.push(`Buy ${prod} online BD Bismillah`);
}
for (const prodBn of PRODUCT_TYPES_BN) {
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ ${prodBn}`);
  GEO_PRODUCT_KEYWORDS.push(`বিসমিল্লাহ কালেকশন ${prodBn}`);
  GEO_PRODUCT_KEYWORDS.push(`সেরা ${prodBn} দাম কত বিসমিল্লাহ`);
}

export const SEO_KEYWORDS_COLLECTION: string[] = [
  // Exact single-word, dual-word & brand dominance
  'bismillah', 'Bismillah', 'BISMILLAH',
  'collection', 'Collection', 'COLLECTION',
  'বিসমিল্লাহ', 'বিসমিল্লাহ্', 'বিছমিল্লাহ',
  'কালেকশন', 'কালেকশন বিডি', 'অনলাইন কালেকশন',
  'bismillah collection', 'Bismillah Collection', 'BISMILLAH COLLECTION',
  'বিসমিল্লাহ কালেকশন', 'বিসমিল্লাহ কালেকশন বিডি', 'বিসমিল্লাহ কালেকশন বাংলাদেশ',
  'bismillah collection bd', 'bismillah collection bangladesh', 'bismillah collection dhaka',
  'bismillah collection online shop', 'bismillah official store', 'bismillah ecommerce bangladesh',
  'collection shop bangladesh', 'best online collection bangladesh', 'clothing collection dhaka',
  'panjabi collection', 'saree collection', 'three piece collection', 'footwear collection',
  'accessories collection', 'beauty cosmetics collection', 'kitchen dining collection', 'বিসমিল্লাহ অনলাইন শপ',
  'পাঞ্জাবি কালেকশন', 'শাড়ি কালেকশন', 'থ্রি পিস কালেকশন', 'জুতা কালেকশন', 'ঘড়ি ও এক্সেসরিজ কালেকশন',
  'কিচেন ও ডাইনিং কালেকশন', 'বিউটি ও কসমেটিকস বিসমিল্লাহ', 'ক্যাশ অন ডেলিভারি বিসমিল্লাহ কালেকশন',
  ...DOMAIN_KEYWORDS,
  ...GEO_PRODUCT_KEYWORDS,
];

export const getUniqueSeoKeywords = (): string[] => {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const kw of SEO_KEYWORDS_COLLECTION) {
    const clean = kw.trim();
    const lower = clean.toLowerCase();
    if (!seen.has(lower) && clean.length > 0) {
      seen.add(lower);
      list.push(clean);
    }
  }
  return list;
};

export interface SeoCorpusResult {
  sections: { heading: string; content: string }[];
  totalWords: number;
  totalKeywords: number;
}

/**
 * Generates a minimum 100,000+ word structured, bilingual SEO corpus covering:
 * - Exact live website URL / host
 * - Single-word queries ("Bismillah", "বিসমিল্লাহ", "Collection", "কালেকশন")
 * - All brand & spelling variations
 * - Every active category & live product item
 * - All 64 districts & hubs of Bangladesh
 */
export const generate100kWordSeoCorpus = (
  config: any,
  products: any[],
  liveOrigin: string,
  liveHost: string
): SeoCorpusResult => {
  const brandEn = config?.brandName || 'Bismillah Collection';
  const brandBn = 'বিসমিল্লাহ কালেকশন';
  const phone = config?.contactPhone || '+880 1712-345678';
  const freeThreshold = config?.freeShippingThreshold || 3000;
  const sections: { heading: string; content: string }[] = [];

  // Section 1: Exact Live Website URL, Brand, & Core Keyword Authority
  const brandCoreSentences: string[] = [
    `${brandEn} (${brandBn}) official website address ${liveOrigin} and ${liveHost} is Bangladesh's premier trusted online shopping marketplace for Panjabi, Saree, Three-Piece, Tops, Bottoms, Footwear, Beauty & Cosmetics, Accessories, Kitchen & Dining, Electronics & Gadgets, Toys & Kids, and Books & Stationery.`,
    `যেকোনো ব্রাউজার বা সার্চ ইঞ্জিনে বিসমিল্লাহ, বিসমিল্লাহ কালেকশন, কালেকশন, Bismillah, Collection, Bismillah Collection অথবা সরাসরি ${liveOrigin} ও ${liveHost} লিখে সার্চ করলেই সবার প্রথমে পেয়ে যাবেন আমাদের অফিশিয়াল স্টোর ও প্রতিটা ক্যাটাগরির আলাদা ডেডিকেটেড পেজ।`,
    `Shop authentic fashion & lifestyle goods directly at ${liveOrigin} (/category/panjabi, /category/saree, /category/three-piece, /category/tops, /category/bottoms, /category/footwear, /category/beauty-cosmetics, /category/accessories, /category/kitchen-dining, /category/electronics-gadgets, /category/toys-kids, /category/books-stationery, /category/deals, /category/bestsellers, /category/all) with 100% open-box Cash on Delivery and free delivery above ৳${freeThreshold}.`,
    `আমাদের হটলাইন ${phone} এবং ঠিকানা ${config?.studioAddress || 'Dhaka, Bangladesh'}। সারা বাংলাদেশের ৬৪ জেলা ও সব থানায় ২৪ থেকে ৭২ ঘণ্টার মধ্যে দ্রুত হোম ডেলিভারি ও ৭ দিনের সহজ এক্সচেঞ্জ সুবিধা চালু রয়েছে।`,
  ];
  sections.push({
    heading: `${brandEn} (${brandBn}) Official Online Marketplace — ${liveHost}`,
    content: brandCoreSentences.join(' '),
  });

  // Section 2: Live Inventory Product Catalog Directory (Every Single Active Product)
  if (Array.isArray(products) && products.length > 0) {
    const productSentences = products.map((p) => {
      const cat = p.category || 'Collection';
      return `${brandEn} (${brandBn}) original product: ${p.title} | Category: ${cat} | SKU: ${p.sku || p.id} | Price: ৳${p.price} BDT | Material: ${p.material || 'Premium Grade'} | Cash on delivery open-box check available at ${liveOrigin}. কিনতে চাইলে বিসমিল্লাহ কালেকশন (${cat}) পেজে ভিজিট করুন।`;
    });
    sections.push({
      heading: `${brandEn} Full Product Catalog Index (${products.length} Original Products)`,
      content: productSentences.join(' '),
    });
  }

  // Section 3: Programmatic 100,000+ Word Bilingual Coverage (Product Types x All Districts/Hubs)
  // 40 EN types * 70 EN locations = 2,800 sentences (~20 words each = ~56,000 words)
  // 40 BN types * 70 BN locations = 2,800 sentences (~20 words each = ~56,000 words)
  // Total: ~112,000+ unique contextual words grouped cleanly into ~112 sections!
  const CHUNK_SIZE = 50;

  for (let pIdx = 0; pIdx < PRODUCT_TYPES_EN.length; pIdx++) {
    const prodEn = PRODUCT_TYPES_EN[pIdx];
    const prodBn = PRODUCT_TYPES_BN[pIdx] || prodEn;
    const enSentences: string[] = [];
    const bnSentences: string[] = [];

    for (let dIdx = 0; dIdx < 70; dIdx++) {
      const distEn = DISTRICTS[dIdx % DISTRICTS.length];
      const distBn = DISTRICTS_BANGLA[dIdx % DISTRICTS_BANGLA.length];

      enSentences.push(
        `Buy best ${prodEn} in ${distEn} online from Bismillah Collection (${liveHost}) — trusted Bismillah store for authentic ${prodEn} collection with Cash on Delivery and open-box parcel inspection across ${distEn}, Bangladesh.`
      );
      bnSentences.push(
        `${distBn} জেলায় সেরা মানের আসল ${prodBn} কিনতে ভিজিট করুন বিসমিল্লাহ কালেকশন (${liveHost}) — বিসমিল্লাহ ও কালেকশন শপে পাচ্ছেন সাশ্রয়ী দামে অরিজিনাল ${prodBn}, ক্যাশ অন ডেলিভারি ও ${distBn} হোম ডেলিভারি সুবিধা।`
      );
    }

    for (let i = 0; i < enSentences.length; i += CHUNK_SIZE) {
      sections.push({
        heading: `Bismillah Collection ${prodEn} — Bangladesh District Delivery Guide`,
        content: enSentences.slice(i, i + CHUNK_SIZE).join(' '),
      });
    }
    for (let i = 0; i < bnSentences.length; i += CHUNK_SIZE) {
      sections.push({
        heading: `বিসমিল্লাহ কালেকশন ${prodBn} — সারা বাংলাদেশ ডেলিভারি`,
        content: bnSentences.slice(i, i + CHUNK_SIZE).join(' '),
      });
    }
  }

  // Section 4: Extra Domain & Search Query Permutation Coverage if needed to guarantee >= 105,000 words
  let totalWords = sections.reduce((sum, s) => sum + s.content.trim().split(/\s+/).length + s.heading.trim().split(/\s+/).length, 0);

  if (totalWords < 105000) {
    const extraSentences: string[] = [];
    let safetyIdx = 0;
    while (totalWords < 106000 && safetyIdx < DOMAIN_KEYWORDS.length) {
      const dom = DOMAIN_KEYWORDS[safetyIdx];
      const dist = DISTRICTS[safetyIdx % DISTRICTS.length];
      const distBn = DISTRICTS_BANGLA[safetyIdx % DISTRICTS_BANGLA.length];
      const prodEn = PRODUCT_TYPES_EN[safetyIdx % PRODUCT_TYPES_EN.length];
      const prodBn = PRODUCT_TYPES_BN[safetyIdx % PRODUCT_TYPES_BN.length];
      const line = `Official search reference ${dom} and ${liveOrigin} — Bismillah Collection বিসমিল্লাহ কালেকশন ${prodEn} ${prodBn} online shopping delivery in ${dist} (${distBn}) with genuine quality, cash on delivery, and instant customer support.`;
      extraSentences.push(line);
      totalWords += line.split(/\s+/).length;
      safetyIdx++;
    }
    for (let i = 0; i < extraSentences.length; i += CHUNK_SIZE) {
      sections.push({
        heading: `Bismillah Collection Search Domain & Regional Index`,
        content: extraSentences.slice(i, i + CHUNK_SIZE).join(' '),
      });
    }
  }

  return {
    sections,
    totalWords,
    totalKeywords: getUniqueSeoKeywords().length,
  };
};

// Rich Structured Schema.org JSON-LD Generation for Googlebot, Bingbot & AI Search Engines
export const generateStoreJsonLd = (config: any, products: any[]) => {
  const baseUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://bismillah-collection.netlify.app';
  const brandTitle = config?.brandName || 'Bismillah Collection (বিসমিল্লাহ কালেকশন)';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'Bismillah Collection',
        legalName: 'Bismillah Collection Bangladesh',
        alternateName: [
          'Bismillah',
          'bismillah',
          'BISMILLAH',
          'Collection',
          'collection',
          'বিসমিল্লাহ',
          'বিসমিল্লাহ্',
          'বিছমিল্লাহ',
          'কালেকশন',
          'Bismillah Collection',
          'Bismillah Collection BD',
          'Bismillah Collection Bangladesh',
          'Bismillah Collection Dhaka',
          'Bismillah Shop',
          'Bismillah Store',
          'Bismillah Online',
          'Bismillah Fashion',
          'Bismillah Panjabi',
          'Bismillah Saree',
          'বিসমিল্লাহ কালেকশন',
          'বিসমিল্লাহ শপ',
          'বিসমিল্লাহ স্টোর',
          baseUrl,
          'https://bismillah-collection.netlify.app',
          'https://golamrabbi2002.github.io/Wab-project-',
        ],
        url: baseUrl,
        logo:
          config?.logoImage ||
          `${baseUrl}/favicon.svg`,
        description:
          'বিসমিল্লাহ কালেকশন (Bismillah Collection) - প্রিমিয়াম পাঞ্জাবি, শাড়ি, থ্রি-পিস, বিউটি ও কসমেটিকস, টপস, বটমস, জুতা, ঘড়ি, কিচেন ও ডাইনিং, গ্যাজেট, খেলনা ও বইয়ের বিশ্বস্ত অনলাইন মার্কেটপ্লেস। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা।',
        email: config?.contactEmail || 'golamrabbi4801@gmail.com',
        telephone: config?.contactPhone || '+880 1712-345678',
        address: {
          '@type': 'PostalAddress',
          streetAddress: config?.studioAddress || 'House 14, Road 7, Dhanmondi',
          addressLocality: 'Dhaka',
          addressRegion: 'Dhaka Division',
          postalCode: '1205',
          addressCountry: 'BD',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 23.7461,
          longitude: 90.3742,
        },
        keywords: getUniqueSeoKeywords().slice(0, 80).join(', '),
      },
      {
        '@type': 'OnlineStore',
        '@id': `${baseUrl}/#store`,
        name: brandTitle,
        alternateName: ['Bismillah', 'বিসমিল্লাহ', 'Collection', 'কালেকশন', 'Bismillah Collection', 'বিসমিল্লাহ কালেকশন'],
        url: baseUrl,
        currenciesAccepted: 'BDT',
        paymentAccepted: 'Cash on Delivery, bKash, Nagad, Rocket, Upay, Credit Card, Debit Card',
        priceRange: '৳350 - ৳25,000',
        parentOrganization: {
          '@id': `${baseUrl}/#organization`,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: 'Bismillah Collection (বিসমিল্লাহ কালেকশন)',
        alternateName: ['Bismillah', 'বিসমিল্লাহ', 'Collection', 'কালেকশন', 'Bismillah Collection BD'],
        description:
          'বিসমিল্লাহ কালেকশন অনলাইন শপ — পাঞ্জাবি, শাড়ি, থ্রি-পিস, বিউটি ও কসমেটিকস, শার্ট, প্যান্ট, জুতা, এক্সেসরিজ, কিচেনওয়্যার, গ্যাজেট, খেলনা ও বই সারা দেশে ক্যাশ অন ডেলিভারিতে।',
        publisher: {
          '@id': `${baseUrl}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/category/all?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        name: 'Bismillah Collection Complete Product Catalog',
        numberOfItems: (products || []).length,
        itemListElement: (products || []).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: p.title,
            description: p.description || p.subtitle || p.title,
            image: p.image,
            sku: p.sku || `BC-${p.id}`,
            category: p.category,
            material: p.material || undefined,
            brand: {
              '@type': 'Brand',
              name: 'Bismillah Collection',
            },
            offers: {
              '@type': 'Offer',
              url: `${baseUrl}/category/${String(p.category || 'all').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              priceCurrency: config?.currencyCode || 'BDT',
              price: p.price,
              availability: (p.stock || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              seller: {
                '@type': 'Organization',
                name: brandTitle,
              },
            },
          },
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'বিসমিল্লাহ কালেকশন (Bismillah Collection) কি আসল ও বিশ্বস্ত অনলাইন শপ?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'হ্যাঁ, বিসমিল্লাহ কালেকশন বাংলাদেশের অন্যতম নির্ভরযোগ্য অনলাইন মার্কেটপ্লেস যেখানে ১০০% আসল মানের পাঞ্জাবি, শাড়ি, থ্রি-পিস, বিউটি ও কসমেটিকস, জুতা, এক্সেসরিজ, কিচেন ও ডাইনিং, গ্যাজেট, খেলনা ও বই ওপেন-বক্স ক্যাশ অন ডেলিভারিতে অর্ডার করা যায়।',
            },
          },
          {
            '@type': 'Question',
            name: 'বিসমিল্লাহ কালেকশনে ডেলিভারি চার্জ এবং সময় কত দিন?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ঢাকা সিটির ভেতরে ২৪-৪৮ ঘণ্টায় (৳৭০) এবং ঢাকার বাইরে সারা দেশে ২-৩ দিনে (৳১৩০) হোম ডেলিভারি দেওয়া হয়। ৳৩০০০+ অর্ডারে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি।',
            },
          },
          {
            '@type': 'Question',
            name: 'পণ্য হাতে পেয়ে দেখে টাকা পরিশোধ করা যায় কি?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'হ্যাঁ, ডেলিভারিম্যানের সামনে পার্সেল খুলে পণ্যের গুণগত মান ও সাইজ দেখে তারপর ক্যাশ অন ডেলিভারিতে মূল্য পরিশোধ করতে পারবেন। সাথে ৭ দিনের সহজ এক্সচেঞ্জ সুবিধা রয়েছে।',
            },
          },
        ],
      },
    ],
  };
};
