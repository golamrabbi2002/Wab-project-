import React from 'react';
import { Product, StoreConfig } from '../types';
import { X, Star, ShoppingCart, CheckCircle2, ShieldCheck, Trash2 } from 'lucide-react';

interface ProductCompareModalProps {
  products: Product[];
  config: StoreConfig;
  isOpen: boolean;
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onAddToCart: (product: Product, size?: string) => void;
  onQuickView: (product: Product) => void;
}

export const ProductCompareModal: React.FC<ProductCompareModalProps> = ({
  products,
  config,
  isOpen,
  onClose,
  onRemoveProduct,
  onAddToCart,
  onQuickView,
}) => {
  if (!isOpen || products.length === 0) return null;

  const currency = config.currencySymbol || '৳';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="relative bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-neutral-200 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#131921] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <span>⚖️ পণ্যের তুলনা (Product Comparison)</span>
              <span className="bg-[#febd69] text-[#111] text-[11px] font-bold px-2 py-0.5 rounded-full">
                {products.length} টি পণ্য
              </span>
            </h3>
            <p className="text-xs text-neutral-300 mt-0.5">
              দাম, ম্যাটেরিয়াল, রেটিং এবং সাইজ পাশাপাশি তুলনা করে সেরা পণ্যটি বেছে নিন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="min-w-[600px]">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200">
                  <th className="w-36 py-3 px-3 text-neutral-500 font-bold uppercase text-[11px] align-top">
                    বিবরণ
                  </th>
                  {products.map((p) => (
                    <th key={p.id} className="py-3 px-3 align-top">
                      <div className="relative bg-neutral-50 border border-neutral-200 rounded-xl p-3 flex flex-col items-center text-center">
                        <button
                          type="button"
                          onClick={() => onRemoveProduct(p.id)}
                          className="absolute top-2 right-2 p-1 rounded-full bg-white text-neutral-500 hover:text-rose-600 shadow-sm border border-neutral-200 cursor-pointer"
                          title="তুলনা থেকে সরান"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div
                          onClick={() => {
                            onClose();
                            onQuickView(p);
                          }}
                          className="w-24 h-28 rounded-lg overflow-hidden bg-white border border-neutral-200 mb-2 cursor-pointer"
                        >
                          <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onQuickView(p);
                          }}
                          className="font-bold text-xs text-[#0f1111] hover:text-[#007185] line-clamp-2 cursor-pointer"
                        >
                          {p.title}
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-200">
                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">মূল্য ও ছাড়</td>
                  {products.map((p) => {
                    const disc =
                      p.originalPrice && p.originalPrice > p.price
                        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                        : null;
                    return (
                      <td key={p.id} className="py-3 px-3">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-base font-extrabold text-[#b12704]">
                            {currency}{p.price.toLocaleString('en-BD')}
                          </span>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <span className="text-xs text-neutral-400 line-through">
                              {currency}{p.originalPrice.toLocaleString('en-BD')}
                            </span>
                          )}
                          {disc && (
                            <span className="text-[10px] font-bold bg-[#cc0c39] text-white px-1.5 py-0.5 rounded">
                              -{disc}%
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">কাস্টমার রেটিং</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <div className="flex text-[#de7921]">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < Math.round(p.rating || 5) ? 'fill-[#de7921]' : 'text-neutral-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-bold text-xs text-neutral-800">{p.rating || 4.8}</span>
                        <span className="text-[11px] text-[#007185]">({p.reviewsCount || 32})</span>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">স্টক অবস্থা</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3">
                      {p.stock > 0 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" /> স্টকে আছে ({p.stock} টি)
                        </span>
                      ) : (
                        <span className="text-rose-600 font-bold text-xs">স্টক শেষ</span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">ম্যাটেরিয়াল / ফেব্রিক</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-neutral-700 leading-relaxed">
                      {p.material || 'প্রিমিয়াম অথেনটিক কোয়ালিটি'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">উপলব্ধ সাইজ</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3">
                      <div className="flex flex-wrap gap-1">
                        {(p.sizes || ['Standard']).map((sz) => (
                          <span
                            key={sz}
                            className="px-2 py-0.5 bg-neutral-100 border border-neutral-300 rounded text-[11px] font-semibold text-neutral-800"
                          >
                            {sz}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3 px-3 font-bold text-neutral-600 text-xs">গ্যারান্টি</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-neutral-600">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" /> ওপেন-বক্স ক্যাশ অন ডেলিভারি
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-4 px-3 font-bold text-neutral-600 text-xs">অ্যাকশন</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-3">
                      <button
                        type="button"
                        disabled={p.stock <= 0}
                        onClick={() => {
                          onAddToCart(p, p.sizes?.[0] || 'Standard');
                        }}
                        className="w-full py-2.5 px-3 bg-[#ffd814] hover:bg-[#f7ca00] text-[#0f1111] font-bold text-xs rounded-full border border-[#fcd200] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>কার্ট-এ যোগ করুন</span>
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
