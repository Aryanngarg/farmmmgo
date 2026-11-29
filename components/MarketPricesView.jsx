'use client';

import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  MapPin, 
  Calendar, 
  Search, 
  Calculator, 
  ArrowRight, 
  Info, 
  CheckCircle2, 
  Sparkles,
  Layers,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { translations } from '../lib/i18n';
import { MANDI_BENCHMARKS, MANDI_MARKETS } from '../lib/mandiData';
import Card from './Card';

export default function MarketPricesView({ lang = 'en', onSelectListCrop }) {
  const t = translations[lang] || translations.en;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMarketFilter, setSelectedMarketFilter] = useState('All');

  // Interactive Comparison Calculator State
  const [calcCrop, setCalcCrop] = useState('Tomato');
  const [calcExpectedPrice, setCalcExpectedPrice] = useState('24');
  const [calcQuantityKg, setCalcQuantityKg] = useState('500');

  const filteredMandi = MANDI_BENCHMARKS.filter(item => {
    const matchesSearch = item.crop.toLowerCase().includes(searchTerm.toLowerCase()) || item.market.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMarket = selectedMarketFilter === 'All' || item.market.includes(selectedMarketFilter);
    return matchesSearch && matchesMarket;
  });

  const selectedBenchmark = MANDI_BENCHMARKS.find(m => m.crop.toLowerCase() === calcCrop.toLowerCase()) || MANDI_BENCHMARKS[0];
  const expectedPerKg = parseFloat(calcExpectedPrice) || 0;
  const expectedPerQuintal = expectedPerKg * 100;
  const mandiPerKg = selectedBenchmark.modalPriceKg;
  const mandiPerQuintal = selectedBenchmark.modalPriceQuintal;
  const diffPerKg = expectedPerKg - mandiPerKg;
  const diffPerQuintal = expectedPerQuintal - mandiPerQuintal;
  const totalRevenue = expectedPerKg * (parseFloat(calcQuantityKg) || 0);

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto font-poppins">
      
      {/* Header Banner */}
      <div className="bg-farmTeal text-white rounded-3xl p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-60 h-60 rounded-full bg-white/10 filter blur-xl pointer-events-none" />
        
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs">
            <TrendingUp size={14} className="text-farmOrange" />
            <span>Govt. APMC Agmarknet Benchmarks</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.mandiSectionTitle}
          </h1>

          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {t.mandiSubtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-white/90">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Official APMC Mandi Feeds
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Modal Rates per Quintal & kg
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Real-Time Comparison
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Price Comparison Calculator */}
      <Card className="border-farmBorder p-5 sm:p-6 bg-white shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-farmBorder">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-farmGreenLight rounded-xl text-farmGreen">
              <Calculator size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-farmText">
                {t.comparisonTitle}
              </h2>
              <p className="text-[11px] text-farmMuted">Check your expected selling price against today's wholesale mandi price</p>
            </div>
          </div>
          <span className="text-xs font-bold text-farmGreen bg-farmGreenLight px-3 py-1 rounded-full">
            Live Benchmarking
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">Select Crop</label>
            <select
              value={calcCrop}
              onChange={(e) => setCalcCrop(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-farmBorder text-xs font-bold text-farmText focus:outline-none focus:border-farmGreen"
            >
              {MANDI_BENCHMARKS.map((m) => (
                <option key={m.crop} value={m.crop}>
                  {m.crop} ({m.market})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">Your Expected Price (₹/kg)</label>
            <input
              type="number"
              step="any"
              value={calcExpectedPrice}
              onChange={(e) => setCalcExpectedPrice(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-farmBorder text-xs font-bold text-farmText focus:outline-none focus:border-farmGreen"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">Harvest Quantity (kg)</label>
            <input
              type="number"
              value={calcQuantityKg}
              onChange={(e) => setCalcQuantityKg(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-farmBorder text-xs font-bold text-farmText focus:outline-none focus:border-farmGreen"
            />
          </div>
        </div>

        {/* Comparison Output Row */}
        <div className="bg-farmBg rounded-2xl p-4 border border-farmBorder grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-farmMuted text-[11px]">Today's Mandi Benchmark:</span>
            <p className="text-base font-bold text-farmText mt-0.5">
              ₹{mandiPerKg} / kg <span className="text-xs text-farmMuted font-normal">(₹{mandiPerQuintal}/quintal)</span>
            </p>
            <p className="text-[10px] text-farmMuted mt-0.5">{selectedBenchmark.market}</p>
          </div>

          <div>
            <span className="text-farmMuted text-[11px]">Your Asking Rate:</span>
            <p className="text-base font-bold text-farmText mt-0.5">
              ₹{expectedPerKg} / kg <span className="text-xs text-farmMuted font-normal">(₹{expectedPerQuintal}/quintal)</span>
            </p>
            <p className={`text-[10px] font-bold mt-0.5 flex items-center gap-1 ${
              diffPerKg > 0 ? 'text-farmGreen' : diffPerKg < 0 ? 'text-farmOrange' : 'text-farmMuted'
            }`}>
              {diffPerKg > 0 ? (
                <>
                  <ArrowUpRight size={12} />
                  <span>+₹{diffPerKg.toFixed(1)}/kg (+₹{diffPerQuintal}/quintal above Mandi)</span>
                </>
              ) : diffPerKg < 0 ? (
                <>
                  <ArrowDownRight size={12} />
                  <span>-₹{Math.abs(diffPerKg).toFixed(1)}/kg (Competitive discount)</span>
                </>
              ) : (
                <span>Matches current APMC benchmark</span>
              )}
            </p>
          </div>

          <div className="sm:border-l sm:border-farmBorder sm:pl-4">
            <span className="text-farmMuted text-[11px]">Estimated Gross Harvest Value:</span>
            <p className="text-lg font-extrabold text-farmGreen mt-0.5">
              ₹{Math.round(totalRevenue).toLocaleString()}
            </p>
            <p className="text-[10px] text-farmMuted mt-0.5">Based on {calcQuantityKg} kg lot</p>
          </div>
        </div>
      </Card>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3.5 top-3 text-farmMuted" />
          <input
            type="text"
            placeholder="Search crop or APMC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-farmBorder bg-white text-xs font-medium focus:border-farmGreen focus:outline-none shadow-soft"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedMarketFilter('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedMarketFilter === 'All'
                ? 'bg-farmText text-white shadow-soft'
                : 'bg-white border border-farmBorder text-farmMuted hover:bg-stone-50'
            }`}
          >
            All Markets
          </button>
          {MANDI_MARKETS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMarketFilter(m.name.split(' ')[0])}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedMarketFilter === m.name.split(' ')[0]
                  ? 'bg-farmText text-white shadow-soft'
                  : 'bg-white border border-farmBorder text-farmMuted hover:bg-stone-50'
              }`}
            >
              {m.district}
            </button>
          ))}
        </div>
      </div>

      {/* Mandi Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMandi.map((item) => {
          const isUp = item.trend === 'up';
          const isDown = item.trend === 'down';

          return (
            <Card key={item.crop} className="p-4 sm:p-5 border-farmBorder bg-white shadow-card space-y-3.5 hover:border-farmGreen/50 transition-all">
              
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-farmText">{item.crop}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                      {item.grade}
                    </span>
                  </div>
                  <p className="text-xs text-farmMuted flex items-center gap-1 mt-0.5">
                    <MapPin size={11} className="text-farmGreen" />
                    <span>{item.market}</span>
                  </p>
                </div>

                <div className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                  isUp ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : isDown ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-stone-100 text-stone-700'
                }`}>
                  {isUp ? <TrendingUp size={13} /> : isDown ? <TrendingDown size={13} /> : <Minus size={13} />}
                  <span>{item.changePct}</span>
                </div>
              </div>

              {/* Price Details */}
              <div className="bg-farmBg rounded-2xl p-3.5 border border-farmBorder flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-farmMuted uppercase">Modal Rate (Per Quintal)</span>
                  <p className="text-2xl font-extrabold text-farmGreen leading-tight">
                    ₹{item.modalPriceQuintal.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-farmMuted font-medium">
                    Range: ₹{item.minPriceQuintal} – ₹{item.maxPriceQuintal}
                  </p>
                </div>

                <div className="text-right border-l border-farmBorder pl-4">
                  <span className="text-[10px] font-semibold text-farmMuted uppercase">Equivalent Per kg</span>
                  <p className="text-xl font-bold text-farmText leading-tight">
                    ₹{item.modalPriceKg}
                    <span className="text-xs text-farmMuted font-normal"> / kg</span>
                  </p>
                  <p className="text-[10px] text-farmGreen font-semibold">
                    Arrivals: {item.arrivalTons} Tons
                  </p>
                </div>
              </div>

              {/* Footer Source info & Quick List action */}
              <div className="pt-1 flex items-center justify-between text-[11px] text-farmMuted">
                <span className="flex items-center gap-1">
                  <Calendar size={11} className="text-farmGreen" />
                  <span>{item.lastUpdated} • {item.source}</span>
                </span>

                {onSelectListCrop && (
                  <button
                    type="button"
                    onClick={() => onSelectListCrop(item.crop, item.modalPriceKg)}
                    className="font-bold text-farmGreen hover:underline flex items-center gap-0.5"
                  >
                    <span>List this Crop</span>
                    <ArrowRight size={11} />
                  </button>
                )}
              </div>

            </Card>
          );
        })}
      </div>

    </div>
  );
}
