import React, { useState, useEffect } from 'react';
import { StoreConfig } from '../types';
import { X, Shield, Truck, RotateCcw, FileText, CheckCircle2, MapPin } from 'lucide-react';

export type PolicyModalType = 'shipping' | 'returns' | 'privacy' | 'terms';

interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  policyType: PolicyModalType | null;
  config: StoreConfig;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  isOpen,
  onClose,
  policyType,
  config,
}) => {
  const [activeTab, setActiveTab] = useState<PolicyModalType>('shipping');

  useEffect(() => {
    if (policyType) setActiveTab(policyType);
  }, [policyType]);

  if (!isOpen || !policyType) return null;

  const tabs: { id: PolicyModalType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'shipping', label: 'ডেলিভারি নীতিমালা', icon: Truck },
    { id: 'returns', label: 'রিটার্ন ও এক্সচেঞ্জ', icon: RotateCcw },
    { id: 'privacy', label: 'গোপনীয়তা সুরক্ষা', icon: Shield },
    { id: 'terms', label: 'শর্তাবলি', icon: FileText },
  ];

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];
  const Icon = currentTab.icon;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-neutral-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 p-6 sm:p-8 max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-950 rounded-full hover:bg-neutral-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4 text-neutral-950 pr-8">
          <div className="p-2.5 bg-neutral-950 text-amber-400 rounded-xl">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg sm:text-xl font-bold">{config.brandName || 'BISMILLAH COLLECTION'} — গ্রাহক নীতিমালা</h3>
            <p className="text-[11px] text-neutral-500">সারা বাংলাদেশে বিশ্বস্ত হোম ডেলিভারি ও গ্রাহক সুরক্ষা গ্যারান্টি</p>
          </div>
        </div>

        {/* Policy Switcher Tabs */}
        <div className="flex flex-wrap gap-1.5 pb-3 border-b border-neutral-100 mb-4">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active ? 'bg-neutral-950 text-white shadow-sm' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto space-y-4 text-neutral-700 text-xs sm:text-sm leading-relaxed pr-1">
          {activeTab === 'shipping' && (
            <div className="space-y-4">
              <p>{config.shippingPolicy}</p>
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-950 text-white">
                    <tr>
                      <th className="py-2.5 px-3">ডেলিভারি জোন</th>
                      <th className="py-2.5 px-3">সম্ভাব্য সময়</th>
                      <th className="py-2.5 px-3">চার্জ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-700" /> ঢাকা সিটি কর্পোরেশন</td>
                      <td className="py-2.5 px-3">২৪ – ৪৮ ঘণ্টা</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{config.currencySymbol || '৳'}{config.deliveryDhakaCity ?? 70}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold">সারা বাংলাদেশ (৬৪ জেলা)</td>
                      <td className="py-2.5 px-3">২ – ৩ কর্মদিবস</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{config.currencySymbol || '৳'}{config.deliveryOutsideDhaka ?? 130}</td>
                    </tr>
                    <tr className="bg-emerald-50/70">
                      <td className="py-2.5 px-3 font-bold text-emerald-900">৳{config.freeShippingThreshold || 3000}+ টাকার অর্ডার</td>
                      <td className="py-2.5 px-3 text-emerald-800">এক্সপ্রেস হোম ডেলিভারি</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">সম্পূর্ণ ফ্রি</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-neutral-500">কুরিয়ার পার্টনার: Steadfast Courier, Pathao Courier ও REDX Logistics।</p>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-3">
              <p>{config.returnPolicy}</p>
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-950">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>ডেলিভারিম্যানের সামনে চেক করে নেওয়ার সুযোগ (Open-Box Check)</span>
                </div>
                <p>পণ্য হাতে পাওয়ার পর ডেলিভারি ম্যানের উপস্থিতিতে কালার, কাপড় ও মান পরীক্ষা করে মূল্য পরিশোধ করতে পারবেন। কোনো ত্রুটি থাকলে ডেলিভারি চার্জ ছাড়াই সাথে সাথে ফেরত দেওয়া যাবে।</p>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-600">
                <li>পণ্য গ্রহণের ৭ দিনের মধ্যে অব্যবহৃত ও ট্যাগ অক্ষত অবস্থায় সাইজ বা ডিজাইন এক্সচেঞ্জ করা যাবে।</li>
                <li>ভুল পণ্য বা ড্যামেজড আইটেম ডেলিভারি হলে সম্পূর্ণ ফ্রি রিটার্ন ও রিপ্লেসমেন্ট প্রদান করা হয়।</li>
              </ul>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <p>{config.privacyPolicy}</p>
              <p className="text-xs text-neutral-600">
                আপনার নাম, মোবাইল নম্বর, ইমেইল এবং ডেলিভারি ঠিকানা শুধুমাত্র কুরিয়ার ডেলিভারি ও অর্ডার স্ট্যাটাস জানানোর জন্য ব্যবহৃত হয়। কোনো তৃতীয় পক্ষের সাথে গ্রাহকের তথ্য শেয়ার বা বিক্রি করা হয় না।
              </p>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              <p>{config.termsOfService}</p>
              <p className="text-xs text-neutral-600">
                ক্যাশ অন ডেলিভারি (COD) এবং বিকাশ/নগদ/রকেট পেমেন্টের ক্ষেত্রে সঠিক ঠিকানা ও সচল মোবাইল নম্বর দেওয়া জরুরি। ছবির সাথে বাস্তব পণ্যের রঙে স্ক্রিন রেজোলিউশন ভেদে সামান্য তারতম্য হতে পারে।
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between">
          <span className="text-[11px] text-neutral-500">হটলাইন: {config.contactPhone}</span>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
          >
            বুঝতে পেরেছি
          </button>
        </div>
      </div>
    </div>
  );
};
