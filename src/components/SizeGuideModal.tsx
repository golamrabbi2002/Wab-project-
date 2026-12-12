import React, { useState, useEffect } from 'react';
import { X, Ruler, Sparkles, Check } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose, category = 'Tops' }) => {
  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');
  const [selectedGuide, setSelectedGuide] = useState<'men' | 'women' | 'footwear'>('men');

  // Fit Calculator states
  const [userHeight, setUserHeight] = useState<number>(170);
  const [userWeight, setUserWeight] = useState<number>(66);
  const [calcResult, setCalcResult] = useState<string | null>(null);

  useEffect(() => {
    const cat = (category || '').toLowerCase();
    if (cat.includes('foot') || cat.includes('shoe')) {
      setSelectedGuide('footwear');
    } else if (cat.includes('saree') || cat.includes('three') || cat.includes('kurti') || cat.includes('women')) {
      setSelectedGuide('women');
    } else {
      setSelectedGuide('men');
    }
  }, [category, isOpen]);

  if (!isOpen) return null;

  const calculateFit = () => {
    const bmi = userWeight / ((userHeight / 100) * (userHeight / 100));
    if (bmi < 19) setCalcResult('S (38) — স্মার্ট স্লিম ফিট (Slim Tailored Fit)');
    else if (bmi < 22.5) setCalcResult('M (40) — রেগুলার স্ট্যান্ডার্ড ফিট (Regular Fit)');
    else if (bmi < 25.5) setCalcResult('L (42) — আরামদায়ক কমফোর্ট ফিট (Comfortable Fit)');
    else if (bmi < 29) setCalcResult('XL (44) — রিল্যাক্সড স্টাইলিশ ফিট (Generous Fit)');
    else setCalcResult('XXL (46) — ফুল কমফোর্ট ফিট (Extra Comfort Fit)');
  };

  const chartData = {
    women: [
      { size: 'XS (34)', bustIn: '32 - 34', waistIn: '26 - 28', hipsIn: '35 - 37', lengthIn: '39', bustCm: '81 - 86', waistCm: '66 - 71', hipsCm: '89 - 94', lengthCm: '99' },
      { size: 'S (36)', bustIn: '34 - 36', waistIn: '28 - 30', hipsIn: '37 - 39', lengthIn: '40', bustCm: '86 - 91', waistCm: '71 - 76', hipsCm: '94 - 99', lengthCm: '102' },
      { size: 'M (38)', bustIn: '36 - 38', waistIn: '30 - 32', hipsIn: '39 - 41', lengthIn: '41', bustCm: '91 - 97', waistCm: '76 - 81', hipsCm: '99 - 104', lengthCm: '104' },
      { size: 'L (40)', bustIn: '38 - 41', waistIn: '32 - 35', hipsIn: '41 - 44', lengthIn: '42', bustCm: '97 - 104', waistCm: '81 - 89', hipsCm: '104 - 112', lengthCm: '107' },
      { size: 'XL (42)', bustIn: '41 - 44', waistIn: '35 - 38', hipsIn: '44 - 47', lengthIn: '43', bustCm: '104 - 112', waistCm: '89 - 97', hipsCm: '112 - 119', lengthCm: '109' },
      { size: 'XXL (44)', bustIn: '44 - 47', waistIn: '38 - 41', hipsIn: '47 - 50', lengthIn: '44', bustCm: '112 - 119', waistCm: '97 - 104', hipsCm: '119 - 127', lengthCm: '112' },
    ],
    men: [
      { size: 'S (38)', bustIn: '38', waistIn: '28 - 30', hipsIn: '38', lengthIn: '39', bustCm: '96', waistCm: '71 - 76', hipsCm: '96', lengthCm: '99' },
      { size: 'M (40)', bustIn: '40', waistIn: '30 - 32', hipsIn: '40', lengthIn: '41', bustCm: '102', waistCm: '76 - 81', hipsCm: '102', lengthCm: '104' },
      { size: 'L (42)', bustIn: '42', waistIn: '32 - 34', hipsIn: '42', lengthIn: '43', bustCm: '107', waistCm: '81 - 86', hipsCm: '107', lengthCm: '109' },
      { size: 'XL (44)', bustIn: '44', waistIn: '34 - 36', hipsIn: '44', lengthIn: '44', bustCm: '112', waistCm: '86 - 91', hipsCm: '112', lengthCm: '112' },
      { size: 'XXL (46)', bustIn: '46', waistIn: '36 - 40', hipsIn: '46', lengthIn: '45', bustCm: '117', waistCm: '91 - 102', hipsCm: '117', lengthCm: '114' },
    ],
    footwear: [
      { eu: 'EU 36', uk: 'UK 3.5', us: 'US 5.5', cm: '23.0 cm', inches: '9.05 in', note: 'Women Standard' },
      { eu: 'EU 37', uk: 'UK 4.5', us: 'US 6.5', cm: '23.6 cm', inches: '9.30 in', note: 'Women Standard' },
      { eu: 'EU 38', uk: 'UK 5', us: 'US 7', cm: '24.2 cm', inches: '9.53 in', note: 'Women Standard' },
      { eu: 'EU 39', uk: 'UK 6', us: 'US 7', cm: '24.8 cm', inches: '9.76 in', note: 'Unisex / Men Small' },
      { eu: 'EU 40', uk: 'UK 6.5', us: 'US 7.5', cm: '25.5 cm', inches: '10.04 in', note: 'Men Regular' },
      { eu: 'EU 41', uk: 'UK 7.5', us: 'US 8.5', cm: '26.1 cm', inches: '10.28 in', note: 'Men Regular' },
      { eu: 'EU 42', uk: 'UK 8', us: 'US 9', cm: '26.8 cm', inches: '10.55 in', note: 'Men Popular' },
      { eu: 'EU 43', uk: 'UK 9', us: 'US 10', cm: '27.5 cm', inches: '10.83 in', note: 'Men Large' },
      { eu: 'EU 44', uk: 'UK 10', us: 'US 11', cm: '28.2 cm', inches: '11.10 in', note: 'Men Extra Large' },
    ],
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-neutral-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-neutral-950 text-white rounded-lg">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-900">
                বিসমিল্লাহ কালেকশন — সাইজ ও মাপ গাইড
              </h3>
              <p className="text-xs text-neutral-500">
                পাঞ্জাবি, শার্ট, থ্রি-পিস, প্যান্ট ও জুতার নিখুঁত বাংলাদেশি স্ট্যান্ডার্ড সাইজ চার্ট
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 rounded-full hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-neutral-800">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-neutral-100">
            <div className="flex flex-wrap items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
              <button
                onClick={() => setSelectedGuide('men')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedGuide === 'men'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                পাঞ্জাবি, শার্ট ও প্যান্ট
              </button>
              <button
                onClick={() => setSelectedGuide('women')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedGuide === 'women'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                থ্রি-পিস, কুর্তি ও শাড়ি
              </button>
              <button
                onClick={() => setSelectedGuide('footwear')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedGuide === 'footwear'
                    ? 'bg-white text-neutral-950 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                জুতা ও স্যান্ডেল (EU 36–44)
              </button>
            </div>

            {selectedGuide !== 'footwear' && (
              <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
                <button
                  onClick={() => setUnit('inches')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'inches' ? 'bg-neutral-950 text-white shadow-sm' : 'text-neutral-600'
                  }`}
                >
                  ইঞ্চি (in)
                </button>
                <button
                  onClick={() => setUnit('cm')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'cm' ? 'bg-neutral-950 text-white shadow-sm' : 'text-neutral-600'
                  }`}
                >
                  সে.মি. (cm)
                </button>
              </div>
            )}
          </div>

          {/* Table */}
          {selectedGuide === 'footwear' ? (
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-950 text-white uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">EU সাইজ</th>
                    <th className="py-3 px-4">UK</th>
                    <th className="py-3 px-4">US</th>
                    <th className="py-3 px-4">পায়ের মাপ (cm)</th>
                    <th className="py-3 px-4">ইঞ্চি (in)</th>
                    <th className="py-3 px-4">ক্যাটাগরি</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-mono">
                  {chartData.footwear.map((row) => (
                    <tr key={row.eu} className="hover:bg-neutral-50/80">
                      <td className="py-3 px-4 font-bold text-neutral-950 font-sans">{row.eu}</td>
                      <td className="py-3 px-4">{row.uk}</td>
                      <td className="py-3 px-4">{row.us}</td>
                      <td className="py-3 px-4 font-bold text-amber-800">{row.cm}</td>
                      <td className="py-3 px-4">{row.inches}</td>
                      <td className="py-3 px-4 font-sans text-neutral-600">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-950 text-white uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">সাইজ</th>
                    <th className="py-3 px-4">{selectedGuide === 'men' ? 'বুক / চেস্ট' : 'বডি / চেস্ট'}</th>
                    <th className="py-3 px-4">কোমর (Waist)</th>
                    <th className="py-3 px-4">হিপ / ঘের</th>
                    <th className="py-3 px-4">লম্বা (Length)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-mono">
                  {(selectedGuide === 'women' ? chartData.women : chartData.men).map((row, idx) => (
                    <tr key={idx} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-neutral-950 font-sans">{row.size}</td>
                      <td className="py-3 px-4">{unit === 'inches' ? row.bustIn : row.bustCm}</td>
                      <td className="py-3 px-4">{unit === 'inches' ? row.waistIn : row.waistCm}</td>
                      <td className="py-3 px-4">{unit === 'inches' ? row.hipsIn : row.hipsCm}</td>
                      <td className="py-3 px-4">{unit === 'inches' ? row.lengthIn : row.lengthCm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Smart Fit Calculator */}
          <div className="p-5 bg-gradient-to-br from-neutral-900 to-neutral-950 text-white rounded-2xl shadow-md">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>স্মার্ট সাইজ ক্যালকুলেটর (Smart Fit Finder)</span>
            </div>
            <p className="text-xs text-neutral-300 mb-4">
              আপনার উচ্চতা ও ওজন সিলেক্ট করে জেনে নিন কোন সাইজটি আপনার জন্য সবচেয়ে মানানসই।
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                  উচ্চতা (cm): <span className="text-white font-mono font-bold">{userHeight} cm</span>
                </label>
                <input
                  type="range"
                  min="145"
                  max="198"
                  value={userHeight}
                  onChange={(e) => setUserHeight(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                  ওজন (kg): <span className="text-white font-mono font-bold">{userWeight} kg</span>
                </label>
                <input
                  type="range"
                  min="40"
                  max="120"
                  value={userWeight}
                  onChange={(e) => setUserWeight(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={calculateFit}
                  className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all active:scale-95 shadow"
                >
                  আমার সাইজ দেখুন
                </button>
              </div>
            </div>

            {calcResult && (
              <div className="p-3 bg-white/10 border border-white/15 rounded-xl flex items-center gap-3 animate-fadeIn">
                <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[11px] text-neutral-300 uppercase tracking-wider block">আপনার জন্য উপযুক্ত সাইজ:</span>
                  <span className="text-sm font-bold text-amber-300">{calcResult}</span>
                </div>
              </div>
            )}
          </div>

          {/* Measurement Tips */}
          <div className="border-t border-neutral-100 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-neutral-600">
            <div>
              <h4 className="font-bold text-neutral-900 mb-1">১. পাঞ্জাবি ও শার্টের চেস্ট</h4>
              <p className="text-neutral-500 leading-relaxed">
                বগলের নিচ দিয়ে বুকের সবচেয়ে প্রশস্ত অংশ ফিতা দিয়ে মেপে ইঞ্চিতে সাইজ নির্বাচন করুন।
              </p>
            </div>
            <div>
              <h4 className="font-bold text-neutral-900 mb-1">২. প্যান্ট ও কোমরের মাপ</h4>
              <p className="text-neutral-500 leading-relaxed">
                স্বাভাবিক কোমরের মাপ অনুযায়ী ২৮, ৩০, ৩২, ৩৪ বা ৩৬ ওয়েস্ট বেছে নিন।
              </p>
            </div>
            <div>
              <h4 className="font-bold text-neutral-900 mb-1">৩. ৭ দিনের সাইজ এক্সচেঞ্জ</h4>
              <p className="text-neutral-500 leading-relaxed">
                পণ্য হাতে পাওয়ার পর সাইজ ছোট বা বড় হলে ৭ দিনের মধ্যে সহজে এক্সচেঞ্জ করে নেওয়ার সুযোগ পাবেন।
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
