import { Product, StoreConfig } from '../types';
import { categoryToSlug } from '../utils/categoryConfig';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  spokenSummary?: string;
  timestamp: string;
  matchedProducts?: Product[];
  actionPills?: { label: string; action: string }[];
}

export class AiShoppingService {
  /**
   * High-speed query pipeline:
   * 1. Instant local human response for greetings, small-talk, delivery/return/contact FAQs (< 5ms).
   * 2. Compact payload + 3.5s timeout to /api/ai/chat for deeper product/advice questions.
   * 3. Warm, natural human-like client fallback if backend key is absent or slow.
   */
  static async queryAssistant(
    userMessage: string,
    history: ChatMessage[],
    products: Product[],
    storeConfig: StoreConfig
  ): Promise<{ text: string; spokenSummary?: string; matchedProducts: Product[]; actionPills?: { label: string; action: string }[] }> {
    const trimmed = userMessage.trim();
    if (!trimmed) {
      return {
        text: 'জ্বী বলুন, কী খুঁজছেন বা কী জানতে চান? নির্দ্বিধায় লিখুন।',
        spokenSummary: 'বলুন কী জানতে চান?',
        matchedProducts: [],
      };
    }

    // 1. Instant fast-path for pure conversational / policy intents (0ms delay!)
    if (this.isInstantConversationalOrFaq(trimmed)) {
      return this.localKnowledgeAssistant(trimmed, products, storeConfig);
    }

    // 2. Server-side Gemini API proxy with compact product subset & 3.5s latency cap
    try {
      const relevantSubset = this.findRelevantProducts(trimmed, products);
      const compactProducts = (
        relevantSubset.length > 0 ? relevantSubset : products.slice(0, 12)
      )
        .slice(0, 15)
        .map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          price: p.price,
          originalPrice: p.originalPrice,
          stock: p.stock,
          sizes: p.sizes,
          material: p.material,
        }));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          chatHistory: history.slice(-4).map((h) => ({
            sender: h.sender,
            text: h.text,
          })),
          products: compactProducts,
          storeConfig: {
            brandName: storeConfig.brandName,
            aiBotName: storeConfig.aiBotName,
            deliveryDhakaCity: storeConfig.deliveryDhakaCity,
            deliveryOutsideDhaka: storeConfig.deliveryOutsideDhaka,
            freeShippingThreshold: storeConfig.freeShippingThreshold,
            currencySymbol: storeConfig.currencySymbol,
          },
        }),
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.reply) {
          const matchedIds: string[] = Array.isArray(data.matchedProductIds) ? data.matchedProductIds : [];
          const matched = products.filter((p) => matchedIds.includes(p.id));
          return {
            text: data.reply,
            spokenSummary: data.spokenSummary || this.cleanTextForVoice(data.reply).slice(0, 160),
            matchedProducts: matched.length > 0 ? matched : relevantSubset.slice(0, 4),
            actionPills: this.generateActionPills(trimmed, products),
          };
        }
      }
    } catch {
      // Timeout (>3.5s) or server key unavailable -> instant natural fallback
    }

    // 3. Instant Human-Like Local Assistant
    return this.localKnowledgeAssistant(trimmed, products, storeConfig);
  }

  /**
   * Detect short greetings, small-talk, or standard FAQ queries so they respond instantaneously.
   */
  private static isInstantConversationalOrFaq(raw: string): boolean {
    const q = raw.toLowerCase().trim();
    if (this.isSalamQuery(q) || this.isHowAreYouQuery(q)) return true;
    if (
      /^(হাই|হ্যালো|হেলো|ওহে|শুনছো|শুনছেন|hi|hello|hey|helo|hlw|নমস্কার|নমস্তে|আদাব|ধন্যবাদ|থ্যাংকস|thanks|thank you|bye|আল্লাহ হাফেজ)[!?.।,\s]*$/i.test(
        q
      )
    ) {
      return true;
    }
    const wordCount = q.split(/\s+/).length;
    if (
      wordCount <= 6 &&
      (q.includes('ডেলিভারি') ||
        q.includes('চার্জ') ||
        q.includes('রিটার্ন') ||
        q.includes('এক্সচেঞ্জ') ||
        q.includes('নাম্বার') ||
        q.includes('ঠিকানা') ||
        q.includes('তুমি কে') ||
        q.includes('তোমার নাম'))
    ) {
      return true;
    }
    return false;
  }

  static cleanTextForVoice(raw: string): string {
    return (raw || '')
      .replace(/[*_#`~>\[\]\(\)\{\}\|=+]/g, ' ')
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}]/gu, '')
      .replace(/[•●▪■◆★☆✓✔✕✖]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private static isSalamQuery(q: string): boolean {
    const cleaned = q.replace(/[?.,!।\-_]+/g, ' ').trim();
    const tokens = cleaned.split(/\s+/);
    const salamPrefixes = ['আসসালামু', 'আসসালাম', 'সালামু', 'আলাইকুম', 'ওয়ালাইকুম', 'ওয়ালাইকুম'];
    if (salamPrefixes.some((p) => cleaned.includes(p))) return true;
    if (tokens.some((t) => t === 'সালাম' || t === 'সালাম।')) return true;
    if (/\b(assalam|assalamu|as-salam|salam|slam|slm)\b/i.test(cleaned)) return true;
    return false;
  }

  private static isHowAreYouQuery(q: string): boolean {
    const phrases = [
      'কেমন আছেন',
      'কেমন আছো',
      'কেমন আছিস',
      'কেমন আছ',
      'কেমন চলছ',
      'কেমন চলছে',
      'ভালো আছিস',
      'ভাল আছিস',
      'ভালো আছো',
      'ভাল আছো',
      'ভালো আছেন',
      'ভাল আছেন',
      'কী খবর',
      'কি খবর',
      'কী অবস্থা',
      'কি অবস্থা',
      'সব ঠিক',
      'kemon achis',
      'kemon acis',
      'kemon acho',
      'kemon aso',
      'kemon achen',
      'kemon asen',
      'valo achis',
      'bhalo achis',
      'valo acho',
      'valo achen',
      'ki khobor',
      'ki obostha',
      'how are you',
      'how r u',
      'how do you do',
      'whats up',
      "what's up",
    ];
    if (phrases.some((p) => q.includes(p))) return true;
    if (/\b(hru|sup)\b/i.test(q)) return true;
    return false;
  }

  private static extractBudgetNumber(query: string): number | null {
    const bnToEn: Record<string, string> = {
      '০': '0',
      '১': '1',
      '২': '2',
      '৩': '3',
      '৪': '4',
      '৫': '5',
      '৬': '6',
      '৭': '7',
      '৮': '8',
      '৯': '9',
    };
    const normalized = query.replace(/[০-৯]/g, (d) => bnToEn[d] || d).replace(/,/g, '');
    const hasBudgetKeyword =
      /(বাজেট|মধ্যে|ভেতর|নিচে|দামে|কম|টাকা|budget|under|below|within|taka|tk|bdt)/i.test(normalized);
    if (!hasBudgetKeyword) return null;

    const match = normalized.match(/\b(\d{3,6})\b/);
    if (!match) return null;
    const value = Number(match[1]);
    return value >= 100 && value <= 200000 ? value : null;
  }

  /**
   * Natural, warm, human-like Bengali conversational engine.
   */
  private static localKnowledgeAssistant(
    query: string,
    products: Product[],
    config: StoreConfig
  ): { text: string; spokenSummary?: string; matchedProducts: Product[]; actionPills?: { label: string; action: string }[] } {
    const q = query.toLowerCase().trim();
    const brand = config.brandName || 'বিসমিল্লাহ কালেকশন';
    const topStocked = products.filter((p) => (p.stock || 0) > 0);
    const popular = topStocked.length > 0 ? topStocked.slice(0, 4) : products.slice(0, 4);

    const hasSalam = this.isSalamQuery(q);
    const hasHowAreYou = this.isHowAreYouQuery(q);
    const isInformal = q.includes('আছিস') || q.includes('তুই') || q.includes('achis') || q.includes('acis');

    // 1. Strict Greeting Logic: Salam ONLY when user actually offered Salam!
    if (hasSalam && hasHowAreYou) {
      const text = `ওয়া আলাইকুমুস সালাম! আলহামদুলিল্লাহ, আমি বেশ ভালো আছি। 😊 আপনার খবর কী, কেমন আছেন? আজ কি কোনো পাঞ্জাবি, শাড়ি বা বিশেষ কিছু দেখবেন?`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: popular,
        actionPills: this.generateActionPills(query, products),
      };
    }

    if (hasSalam) {
      const text = `ওয়া আলাইকুমুস সালাম ওয়া রাহমাতুল্লাহ! 🌸 কেমন আছেন? "${brand}"-এ আপনাকে স্বাগতম—বলুন আজকে কোন ধরনের জিনিস খুঁজছেন?`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: popular,
        actionPills: this.generateActionPills(query, products),
      };
    }

    if (hasHowAreYou) {
      const text = isInformal
        ? `আলহামদুলিল্লাহ, একদম ফুরফুরে আছি! 😄 তোমার দিনকাল কেমন যাচ্ছে? আজকে কি নিজের জন্য কিছু দেখছ নাকি কারো গিফটের জন্য?`
        : `আলহামদুলিল্লাহ, বেশ ভালো আছি! 😊 আশা করি আপনিও সুস্থ ও ভালো আছেন। বলুন, আজ ${brand} থেকে কী ধরনের পোশাক বা পণ্য দেখতে চাইছেন?`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: this.generateActionPills(query, products),
      };
    }

    // 2. Non-Salam Cultural Greetings
    if (
      q.includes('নমস্কার') ||
      q.includes('নমস্তে') ||
      q.includes('প্রণাম') ||
      q.includes('আদাব') ||
      q.includes('namaskar') ||
      q.includes('namaste') ||
      q.includes('pranam') ||
      /\badab\b/i.test(q)
    ) {
      const replyGreeting = q.includes('আদাব') || /\badab\b/i.test(q) ? 'আদাব!' : 'নমস্কার!';
      const text = `${replyGreeting} 🙏 ভালো আছেন তো? "${brand}"-এ আপনাকে স্বাগতম। আজকে কী খুঁজছেন বলুন, আমি সাথেই আছি।`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: this.generateActionPills(query, products),
      };
    }

    // 3. Casual Non-Salam Greetings (হাই, হ্যালো, Hi, Hello)
    if (
      /^(হাই|হ্যালো|হেলো|ওহে|শুনছো|শুনছেন|hi|hello|hey|helo|hlw)[!?.।,\s]*$/i.test(q) ||
      q.includes('শুভ সকাল') ||
      q.includes('শুভ বিকাল') ||
      q.includes('শুভ সন্ধ্যা') ||
      q.includes('শুভ রাত্রি') ||
      q.includes('good morning') ||
      q.includes('good afternoon') ||
      q.includes('good evening')
    ) {
      const text = `হ্যালো! 😊 "${brand}"-এ স্বাগতম। বলুন, আজ কী দেখাব আপনাকে—পাঞ্জাবি, শাড়ি, থ্রি-পিস নাকি অন্য কিছু?`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: this.generateActionPills(query, products),
      };
    }

    // 4. Bot Identity Queries
    if (
      q.includes('তুমি কে') ||
      q.includes('আপনি কে') ||
      q.includes('তোমার নাম') ||
      q.includes('আপনার নাম') ||
      q.includes('who are you') ||
      q.includes('your name')
    ) {
      const botName = config.aiBotName || 'বিসমিল্লাহ শপিং অ্যাসিস্ট্যান্ট';
      const text = `আমি ${botName}—"${brand}"-এ আপনার ব্যক্তিগত শপিং বন্ধু! 😊 পছন্দসই পণ্য খুঁজে দেওয়া, সাইজ বা কাপড়ের মান বোঝানো কিংবা অর্ডারে সাহায্য করাই আমার কাজ।`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: this.generateActionPills(query, products),
      };
    }

    // 5. Thanks & Goodbye
    if (
      q.includes('ধন্যবাদ') ||
      q.includes('থ্যাংক') ||
      q.includes('thank') ||
      q.includes('আল্লাহ হাফেজ') ||
      q.includes('খোদা হাফেজ') ||
      /\b(bye|goodbye|tnx|thnx)\b/i.test(q)
    ) {
      const text = `একদম কোনো ব্যাপার না, আপনাকেও অনেক ধন্যবাদ! ❤️ যখনই কোনো কিছুর দরকার হবে, নির্দ্বিধায় নক করবেন। ভালো থাকবেন!`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: [
          { label: '🛍️ সব পণ্য দেখুন', action: 'open_cat_all' },
          { label: '📦 অর্ডার ট্র্যাক করুন', action: 'open_tracking' },
        ],
      };
    }

    // 6. Competitor Inquiries & External Website Redirection
    if (
      q.includes('অন্য কোন ওয়েবসাইট') ||
      q.includes('অন্য ওয়েবসাইট') ||
      q.includes('দারাজ') ||
      q.includes('daraz') ||
      q.includes('aarong') ||
      q.includes('আড়ং') ||
      q.includes('অন্য দোকান') ||
      q.includes('অন্য কোথাও') ||
      q.includes('অন্য কোথা থেকে') ||
      q.includes('কোথা থেকে কিনলে ভালো হবে') ||
      q.includes('বাইরে থেকে')
    ) {
      const text = `সত্যি বলতে, অযথা অন্য জায়গায় না ঘুরে "${brand}" থেকেই নেওয়া আপনার জন্য সবচেয়ে নিশ্চিন্ত হবে! 😊 কারণ এখানে ডেলিভারিম্যানের সামনে প্যাকেট খুলে কাপড় বা পণ্য হাতে নিয়ে চেক করে তারপর টাকা দিতে পারবেন। সাথে ৭ দিনের সহজ এক্সচেঞ্জ সুবিধা তো থাকছেই।`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: popular,
        actionPills: this.generateActionPills(query, products),
      };
    }

    // 7. Offers, Deals, Discounts & Coupons
    if (
      q.includes('অফার') ||
      q.includes('ডিসকাউন্ট') ||
      q.includes('ছাড়') ||
      q.includes('ছাড়') ||
      q.includes('কুপন') ||
      q.includes('discount') ||
      q.includes('coupon') ||
      q.includes('offer') ||
      q.includes('deal') ||
      q.includes('sale')
    ) {
      const discounted = products
        .filter((p) => (p.originalPrice && p.originalPrice > p.price) || p.badges?.includes('Sale'))
        .slice(0, 4);
      const text = `হ্যাঁ, এখন বেশ কিছু পণ্যে ২০% থেকে ৩৫% পর্যন্ত দারুণ ছাড় চলছে! 🔥 আর ৳${config.freeShippingThreshold || 3000}-এর বেশি অর্ডার করলে ডেলিভারি চার্জ একদম ফ্রি। নিচের যেকোনো পণ্যে ট্যাপ করলেই ডিটেইলস দেখতে পাবেন।`;
      return {
        text,
        spokenSummary: text,
        matchedProducts: discounted.length > 0 ? discounted : popular,
        actionPills: [
          { label: '🔥 আজকের ডিল পেজ', action: 'open_cat_deals' },
          { label: '⭐ বেস্টসেলার দেখুন', action: 'open_cat_bestsellers' },
        ],
      };
    }

    // 8. Delivery, Shipping, and Payment Rules
    if (
      q.includes('ডেলিভারি') ||
      q.includes('কুরিয়ার') ||
      q.includes('delivery') ||
      q.includes('চার্জ') ||
      q.includes('ক্যাশ অন') ||
      q.includes('cash on') ||
      q.includes('টাকা দিতে হবে') ||
      q.includes('পেমেন্ট') ||
      q.includes('payment') ||
      q.includes('বিকাশ') ||
      q.includes('নগদ')
    ) {
      const insideDhaka = config.deliveryDhakaCity || 70;
      const outsideDhaka = config.deliveryOutsideDhaka || 130;
      const freeLimit = config.freeShippingThreshold || 3000;

      const text = `ঢাকার ভেতরে ডেলিভারি চার্জ মাত্র ৳${insideDhaka} (১-২ দিনে পৌঁছে যাবে), আর ঢাকার বাইরে সারা দেশে ৳${outsideDhaka} (২-৩ দিন)। তবে ৳${freeLimit}+ অর্ডারে ডেলিভারি চার্জ পুরোপুরি ফ্রি! 🚚 সবচেয়ে ভালো দিক হলো, ডেলিভারিম্যানের সামনে প্যাকেট খুলে দেখে তারপর ক্যাশ অন ডেলিভারিতে টাকা দিতে পারবেন।`;

      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: [
          { label: '🛍️ সব পণ্য দেখুন', action: 'open_cat_all' },
          { label: '📦 অর্ডার ট্র্যাক করুন', action: 'open_tracking' },
        ],
      };
    }

    // 9. Return, Size Exchange, and Quality Guarantee
    if (
      q.includes('রিটার্ন') ||
      q.includes('এক্সচেঞ্জ') ||
      q.includes('ফেরত') ||
      q.includes('সাইজ না মিললে') ||
      q.includes('সমস্যা হলে') ||
      q.includes('গ্যারান্টি') ||
      q.includes('return') ||
      q.includes('exchange')
    ) {
      const text = `একদম টেনশন নেবেন না! ডেলিভারির সময় পার্সেল খুলে পছন্দ না হলে বা কোনো সমস্যা দেখলে সাথে সাথেই ফেরত দিতে পারবেন। তাছাড়া সাইজে ছোট-বড় হলে ৭ দিনের মধ্যে খুব সহজেই এক্সচেঞ্জ করে নেওয়ার সুযোগ আছে। 😊`;

      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: [
          { label: '📏 সাইজ গাইড দেখুন', action: 'open_size_guide' },
          { label: '🛍️ সব পণ্য দেখুন', action: 'open_cat_all' },
        ],
      };
    }

    // 10. Store Contact & Identity Inquiries
    if (
      q.includes('যোগাযোগ') ||
      q.includes('নাম্বার') ||
      q.includes('ফোন') ||
      q.includes('ঠিকানা') ||
      q.includes('contact') ||
      q.includes('phone') ||
      q.includes('address') ||
      q.includes('হোয়াটসঅ্যাপ') ||
      q.includes('whatsapp')
    ) {
      const phone = config.contactPhone || '01XXXXXXXXX';
      const address = config.studioAddress || 'ঢাকা, বাংলাদেশ';
      const text = `আমাদের সাথে সরাসরি কথা বলতে কল বা হোয়াটসঅ্যাপ করতে পারেন ${phone} নাম্বারে। আর আমাদের ঠিকানা হলো: ${address}। যেকোনো প্রয়োজনে নির্দ্বিধায় জানাবেন! 📞`;

      return {
        text,
        spokenSummary: text,
        matchedProducts: [],
        actionPills: [
          { label: '🛍️ সব পণ্য দেখুন', action: 'open_cat_all' },
          { label: '📦 অর্ডার ট্র্যাক করুন', action: 'open_tracking' },
        ],
      };
    }

    // 11. Budget-based Product Search
    const budgetLimit = this.extractBudgetNumber(query);
    if (budgetLimit !== null) {
      const relevant = this.findRelevantProducts(query, products);
      const sourcePool = relevant.length > 0 ? relevant : products;
      const withinBudget = sourcePool
        .filter((p) => p.price <= budgetLimit)
        .sort((a, b) => b.price - a.price);

      if (withinBudget.length > 0) {
        const first = withinBudget[0];
        const text = `৳${budgetLimit.toLocaleString('en-BD')}-এর ভেতরে দারুণ ${withinBudget.length}টি অপশন পেয়েছি! যেমন '${first.title}' মাত্র ৳${first.price.toLocaleString('en-BD')}। নিচের যেকোনো কার্ডে ট্যাপ করলেই পুরো ছবি আর ডিটেইলস দেখতে পারবেন।`;
        return {
          text,
          spokenSummary: text,
          matchedProducts: withinBudget.slice(0, 4),
          actionPills: this.generateActionPills(query, products),
        };
      } else {
        const cheapest = [...sourcePool].sort((a, b) => a.price - b.price).slice(0, 3);
        const text = `৳${budgetLimit.toLocaleString('en-BD')}-এর নিচে এই আইটেমটা আপাতত নেই, তবে এর কাছাকাছি দামেই দারুণ কিছু কালেকশন শুরু হচ্ছে ৳${cheapest[0]?.price?.toLocaleString('en-BD') || 550} থেকে। নিচে ট্যাপ করে একবার দেখে নিন!`;
        return {
          text,
          spokenSummary: text,
          matchedProducts: cheapest,
          actionPills: this.generateActionPills(query, products),
        };
      }
    }

    // 12. Dynamic Inventory Product Search across all categories & synonyms
    const matched = this.findRelevantProducts(query, products);
    if (matched.length > 0) {
      const featured = matched[0];
      const priceText = `${config.currencySymbol || '৳'}${featured.price.toLocaleString('en-BD')}`;
      const catSlug = categoryToSlug(featured.category);

      const text = `জ্বী, অবশ্যই! '${featured.title}'-সহ বেশ সুন্দর কিছু কালেকশন এখন স্টকে আছে—এর দাম মাত্র ${priceText}। ${featured.material ? `তৈরি হয়েছে ${featured.material} দিয়ে। ` : ''}নিচের যেকোনো প্রোডাক্টে ট্যাপ করলেই এর পেজ ও সম্পূর্ণ ডিটেইলস খুলে যাবে!`;

      return {
        text,
        spokenSummary: text,
        matchedProducts: matched.slice(0, 4),
        actionPills: [
          { label: `📂 ${featured.category} পেজ খুলুন`, action: `open_cat_${catSlug}` },
          ...this.generateActionPills(query, products).slice(0, 2),
        ],
      };
    }

    // 13. Natural Neutral Fallback (Never robotic, never forces Salam)
    const text = `বুঝতে পারছি! 😊 তবে আরেকটু পরিষ্কার করে বলবেন কি ঠিক কোন জিনিসটা খুঁজছেন? যেমন লিখতে পারেন—"সিল্ক শাড়ি দেখাও", "১৫০০ টাকার পাঞ্জাবি", বা "ডেলিভারি চার্জ কত"। আমি এখনই খুঁজে দিচ্ছি!`;

    return {
      text,
      spokenSummary: text,
      matchedProducts: popular,
      actionPills: this.generateActionPills(query, products),
    };
  }

  /**
   * Helper to find relevant products based on query tokens & multilingual synonyms.
   */
  private static findRelevantProducts(query: string, products: Product[]): Product[] {
    const q = query.toLowerCase().trim();
    if (!q || !products || products.length === 0) return [];

    const stopWords = new Set([
      'আছে', 'কি', 'কী', 'কত', 'দাম', 'দেখাও', 'দেখান', 'চাই', 'পাব', 'নিব', 'নেব',
      'মধ্যে', 'টাকা', 'টাকার', 'ভেতরে', 'একটা', 'একটি', 'ভালো', 'সেরা', 'সব',
      'show', 'price', 'want', 'need', 'under', 'taka',
    ]);

    const tokens = q
      .replace(/[?.,!।৳]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !stopWords.has(t) && !/^\d+$/.test(t));

    const synonymGroups: { triggers: string[]; targetCats: string[]; titleHints: string[] }[] = [
      { triggers: ['কিচেন', 'কুকওয়্যার', 'ডিনার', 'ফ্রাই প্যান', 'প্যান', 'কেটলি', 'ব্লেন্ডার', 'kitchen', 'cookware', 'dinner', 'dining', 'pan', 'kettle', 'blender', 'ফ্লাস্ক', 'বক্স'], targetCats: ['kitchen & dining'], titleHints: ['প্যান', 'ডিনার', 'কিচেন', 'কেটলি', 'ব্লেন্ডার', 'ফ্লাস্ক', 'স্পুন'] },
      { triggers: ['বিউটি', 'মেকআপ', 'লিপস্টিক', 'স্কিনকেয়ার', 'কসমেটিকস', 'সিরাম', 'ক্রিম', 'ফাউন্ডেশন', 'beauty', 'makeup', 'lipstick', 'skincare', 'cosmetic', 'serum', 'cream', 'mascara'], targetCats: ['beauty & cosmetics'], titleHints: ['লিপস্টিক', 'আইশ্যাডো', 'সিরাম', 'ক্রিম', 'ফাউন্ডেশন', 'মাসকারা', 'ব্লাশ', 'মেকআপ'] },
      { triggers: ['ল্যাপটপ', 'গ্যাজেট', 'স্মার্টওয়াচ', 'ইয়ারবাড', 'কিবোর্ড', 'মাউস', 'হেডফোন', 'টেক', 'laptop', 'gadget', 'earbud', 'smartwatch', 'keyboard', 'mouse', 'tech', 'electronics'], targetCats: ['electronics & gadgets'], titleHints: ['ল্যাপটপ', 'স্মার্টওয়াচ', 'ইয়ারবাড', 'কিবোর্ড', 'মাউস', 'ল্যাম্প', 'হাব'] },
      { triggers: ['খেলনা', 'বাচ্চা', 'শিশু', 'toy', 'toys', 'kids', 'puzzle', 'block', 'পাজল', 'টেডি'], targetCats: ['toys & kids'], titleHints: ['মন্টেসরি', 'ব্লক', 'খেলনা', 'টেডি', 'ড্রইং', 'সায়েন্স'] },
      { triggers: ['বই', 'উপন্যাস', 'ডায়েরি', 'কলম', 'স্টেশনারি', 'সাহিত্য', 'book', 'books', 'novel', 'diary', 'pen', 'stationery'], targetCats: ['books & stationery'], titleHints: ['বই', 'উপন্যাস', 'ডায়েরি', 'নোটবুক', 'কলম', 'প্যাকেজ'] },
      { triggers: ['পাঞ্জাবি', 'পাঞ্জাবী', 'panjabi', 'punjabi', 'কাবলি', 'kabli'], targetCats: ['panjabi'], titleHints: ['পাঞ্জাবি', 'panjabi'] },
      { triggers: ['শাড়ি', 'শাড়ি', 'saree', 'shari', 'জামদানি', 'কাতান', 'বেনারসি', 'মসলিন'], targetCats: ['saree'], titleHints: ['শাড়ি', 'জামদানি', 'কাতান', 'সিল্ক'] },
      { triggers: ['থ্রি-পিস', 'থ্রিপিস', 'থ্রি পিস', 'three-piece', 'three piece', 'কামিজ', 'সেলোয়ার', 'salwar'], targetCats: ['three-piece'], titleHints: ['থ্রি-পিস', 'থ্রিপিস', 'লন', 'কামিজ'] },
      { triggers: ['শার্ট', 'টি-শার্ট', 'টি শার্ট', 'টপস', 'কুর্তি', 'পোলো', 'shirt', 't-shirt', 'polo', 'tops', 'kurti'], targetCats: ['tops'], titleHints: ['শার্ট', 'পোলো', 'টপ', 'কুর্তি'] },
      { triggers: ['প্যান্ট', 'জিন্স', 'চিনোস', 'পায়জামা', 'ট্রাউজার', 'pant', 'jeans', 'chino', 'bottoms'], targetCats: ['bottoms'], titleHints: ['প্যান্ট', 'জিন্স', 'চিনোস', 'পায়জামা'] },
      { triggers: ['জুতো', 'জুতা', 'স্নিকার্স', 'লোফার', 'স্যান্ডেল', 'shoe', 'sneaker', 'loafer', 'sandal', 'footwear'], targetCats: ['footwear'], titleHints: ['জুতা', 'লোফার', 'স্নিকার্স', 'স্যান্ডেল'] },
      { triggers: ['ঘড়ি', 'ওয়াচ', 'ব্যাগ', 'ওয়ালেট', 'পারফিউম', 'আতর', 'সানগ্লাস', 'বেল্ট', 'watch', 'bag', 'wallet', 'perfume', 'sunglass', 'accessories'], targetCats: ['accessories'], titleHints: ['ঘড়ি', 'ওয়ালেট', 'ব্যাগ', 'পারফিউম', 'সানগ্লাস', 'বেল্ট'] },
    ];

    const scored = products.map((product) => {
      let score = 0;
      const title = (product.title || '').toLowerCase();
      const subtitle = (product.subtitle || '').toLowerCase();
      const category = (product.category || '').toLowerCase();
      const desc = (product.description || '').toLowerCase();
      const material = (product.material || '').toLowerCase();
      const sku = (product.sku || '').toLowerCase();

      if (title.includes(q)) score += 50;
      if (category.includes(q)) score += 40;

      for (const token of tokens) {
        if (title.includes(token)) score += 16;
        if (category.includes(token)) score += 14;
        if (subtitle.includes(token)) score += 8;
        if (desc.includes(token)) score += 6;
        if (material.includes(token)) score += 5;
        if (sku.includes(token)) score += 20;
      }

      for (const group of synonymGroups) {
        if (group.triggers.some((trig) => q.includes(trig))) {
          if (group.targetCats.some((tc) => category.includes(tc))) score += 38;
          if (group.titleHints.some((th) => title.includes(th) || desc.includes(th))) score += 20;
        }
      }

      return { product, score };
    });

    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);
  }

  private static generateActionPills(query: string, products: Product[]): { label: string; action: string }[] {
    const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    const pills: { label: string; action: string }[] = [];

    for (const cat of categories.slice(0, 2)) {
      pills.push({ label: `📂 ${cat} পেজ`, action: `open_cat_${categoryToSlug(cat)}` });
    }

    pills.push({ label: '🚚 ডেলিভারি চার্জ কত?', action: 'ask_delivery' });
    pills.push({ label: '🔥 আজকের ডিল', action: 'open_cat_deals' });

    return pills;
  }
}
