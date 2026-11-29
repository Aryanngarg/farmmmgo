'use client';

import { 
  Sprout, 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  Users, 
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Star,
  Layers,
  ChevronRight
} from 'lucide-react';
import { translations } from '../lib/i18n';
import Logo from './Logo';

export default function LandingPage({ lang = 'en', onSelectRole, onExploreMarket, onOpenTransport }) {
  const t = translations[lang] || translations.en;

  return (
    <div className="min-h-screen bg-farmBg text-farmText font-poppins selection:bg-farmGreenLight selection:text-farmGreen">
      
      {/* Top Banner Notice */}
      <div className="bg-farmGreen text-white text-[11px] py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <span className="w-2 h-2 rounded-full bg-farmOrange animate-pulse" />
        <span>{t.demoBadge}: Direct APMC benchmarks, verified produce grading & pooled farm logistics.</span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Subtle Decorative Background Circles */}
        <div className="absolute top-10 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-farmGreenLight/60 filter blur-3xl pointer-events-none" />
        <div className="absolute top-60 left-0 -ml-20 w-80 h-80 rounded-full bg-farmOrangeLight/60 filter blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-farmGreenLight border border-farmGreen/20 text-farmGreen text-xs font-semibold shadow-soft">
              <Sprout size={14} className="text-farmGreen" />
              <span>{t.tagline}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-farmText tracking-tight leading-[1.18]">
              Sell Smarter. <span className="text-farmGreen">Buy Fresher.</span> Grow Together.
            </h1>

            <p className="text-base sm:text-lg text-farmMuted max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Two Prominent Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onSelectRole('farmer')}
                className="w-full sm:w-auto px-7 py-4 bg-farmGreen hover:bg-farmGreenHover text-white font-bold rounded-2xl flex items-center justify-center gap-2.5 shadow-float transition-all active:scale-[0.98] group"
              >
                <div className="p-1 rounded-lg bg-white/20">
                  <Sprout size={18} className="text-white" />
                </div>
                <span className="text-sm sm:text-base">{t.farmerCTA}</span>
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => onSelectRole('vendor')}
                className="w-full sm:w-auto px-7 py-4 bg-farmOrange hover:bg-farmOrangeHover text-farmText font-bold rounded-2xl flex items-center justify-center gap-2.5 shadow-float transition-all active:scale-[0.98] group"
              >
                <div className="p-1 rounded-lg bg-black/10">
                  <ShoppingBag size={18} className="text-farmText" />
                </div>
                <span className="text-sm sm:text-base">{t.vendorCTA}</span>
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Trust Chips */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-medium text-farmMuted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-farmGreen" /> Zero Middlemen Commission
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-farmGreen" /> Verified Mandi Benchmarks
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-farmGreen" /> 40% Freight Savings
              </span>
            </div>
          </div>

          {/* Hero Right: Live Interactive Card Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-5 shadow-modal border border-farmBorder space-y-4">
              
              {/* Card Header Live Badge */}
              <div className="flex items-center justify-between pb-3 border-b border-farmBorder">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-farmGreenLight flex items-center justify-center text-farmGreen font-bold">
                    <Sprout size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-farmText">Nashik Hybrid Tomato (Grade A)</h3>
                    <p className="text-[10px] text-farmMuted">Farmer: Suresh Patil • Dindori (18 km away)</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  500 kg In Stock
                </span>
              </div>

              {/* Produce Photo Banner */}
              <div className="relative h-44 rounded-2xl overflow-hidden bg-stone-900 group">
                <img
                  src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80"
                  alt="Fresh Tomatoes"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/95 text-emerald-900 shadow-sm backdrop-blur-md">
                    ⭐ Grade A • Export Quality
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-farmGreen text-white shadow-sm">
                    🌱 100% Organic
                  </span>
                </div>

                <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                  <div>
                    <p className="text-[10px] text-emerald-300 font-semibold uppercase">Daily Harvest Lot</p>
                    <span className="text-base font-bold">₹24 / kg</span>
                  </div>
                  <div className="text-right text-[10px] text-stone-300">
                    <p>APMC Mandi: ₹22/kg</p>
                    <p className="text-emerald-400 font-bold">+₹2/kg Premium for Grade A</p>
                  </div>
                </div>
              </div>

              {/* Shared Transport Float Pill */}
              <div className="bg-farmGreenLight/80 border border-farmGreen/20 rounded-2xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-farmGreen text-white rounded-lg">
                    <Truck size={14} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-farmText">Shared Route to Nashik APMC</p>
                    <p className="text-[10px] text-farmGreen font-semibold">3 Nearby Farms Pooled • ₹600/share</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-farmGreen text-white">
                    Save 67%
                  </span>
                </div>
              </div>

              {/* Action Preview */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onExploreMarket}
                  className="py-2.5 px-3 rounded-xl border-2 border-farmGreen text-farmGreen font-bold text-xs hover:bg-farmGreenLight transition-all text-center"
                >
                  Browse Marketplace
                </button>
                <button
                  type="button"
                  onClick={onOpenTransport}
                  className="py-2.5 px-3 rounded-xl bg-farmOrange text-farmText font-bold text-xs hover:bg-farmOrangeHover transition-all text-center"
                >
                  View Shared Freight
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* How FarmGo Works Section */}
      <section className="py-16 bg-white border-y border-farmBorder px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-farmGreen bg-farmGreenLight px-3 py-1 rounded-full border border-farmGreen/20">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-farmText">
              {t.howItWorksTitle}
            </h2>
            <p className="text-sm sm:text-base text-farmMuted">
              {t.howItWorksSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Step 1 */}
            <div className="bg-farmBg rounded-3xl p-6 border border-farmBorder hover:border-farmGreen/50 transition-all space-y-3.5 relative group">
              <div className="w-12 h-12 rounded-2xl bg-farmGreen text-white flex items-center justify-center font-bold text-lg shadow-soft group-hover:scale-105 transition-transform">
                1
              </div>
              <h3 className="text-lg font-bold text-farmText">{t.step1Title}</h3>
              <p className="text-xs sm:text-sm text-farmMuted leading-relaxed">
                {t.step1Desc}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-farmBg rounded-3xl p-6 border border-farmBorder hover:border-farmOrange/50 transition-all space-y-3.5 relative group">
              <div className="w-12 h-12 rounded-2xl bg-farmOrange text-farmText flex items-center justify-center font-bold text-lg shadow-soft group-hover:scale-105 transition-transform">
                2
              </div>
              <h3 className="text-lg font-bold text-farmText">{t.step2Title}</h3>
              <p className="text-xs sm:text-sm text-farmMuted leading-relaxed">
                {t.step2Desc}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-farmBg rounded-3xl p-6 border border-farmBorder hover:border-farmTeal/50 transition-all space-y-3.5 relative group">
              <div className="w-12 h-12 rounded-2xl bg-farmTeal text-white flex items-center justify-center font-bold text-lg shadow-soft group-hover:scale-105 transition-transform">
                3
              </div>
              <h3 className="text-lg font-bold text-farmText">{t.step3Title}</h3>
              <p className="text-xs sm:text-sm text-farmMuted leading-relaxed">
                {t.step3Desc}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Key Benefits Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-farmTeal bg-farmTealLight px-3 py-1 rounded-full border border-farmTeal/20">
            Why Choose FarmGo
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-farmText">
            {t.benefitsTitle}
          </h2>
          <p className="text-sm sm:text-base text-farmMuted">
            {t.benefitsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-11 h-11 rounded-2xl bg-farmGreenLight text-farmGreen flex items-center justify-center">
              <TrendingUp size={22} />
            </div>
            <h4 className="font-bold text-base text-farmText">{t.benefit1Title}</h4>
            <p className="text-xs text-farmMuted leading-relaxed">{t.benefit1Desc}</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-11 h-11 rounded-2xl bg-farmOrangeLight text-farmOrange flex items-center justify-center">
              <Sprout size={22} />
            </div>
            <h4 className="font-bold text-base text-farmText">{t.benefit2Title}</h4>
            <p className="text-xs text-farmMuted leading-relaxed">{t.benefit2Desc}</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-11 h-11 rounded-2xl bg-farmTealLight text-farmTeal flex items-center justify-center">
              <Truck size={22} />
            </div>
            <h4 className="font-bold text-base text-farmText">{t.benefit3Title}</h4>
            <p className="text-xs text-farmMuted leading-relaxed">{t.benefit3Desc}</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>
            <h4 className="font-bold text-base text-farmText">{t.benefit4Title}</h4>
            <p className="text-xs text-farmMuted leading-relaxed">{t.benefit4Desc}</p>
          </div>

        </div>
      </section>

      {/* Statistics Section (Clearly marked illustrative figures) */}
      <section className="py-14 bg-farmGreen text-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.statsTitle}
            </h2>
            <p className="text-xs text-white/70 font-normal">
              {t.statsNote}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-xs">
              <p className="text-3xl sm:text-4xl font-extrabold text-farmOrange">{t.stat1Number}</p>
              <p className="text-xs sm:text-sm text-white/80 font-medium mt-1">{t.stat1Label}</p>
            </div>
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-xs">
              <p className="text-3xl sm:text-4xl font-extrabold text-farmOrange">{t.stat2Number}</p>
              <p className="text-xs sm:text-sm text-white/80 font-medium mt-1">{t.stat2Label}</p>
            </div>
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-xs">
              <p className="text-3xl sm:text-4xl font-extrabold text-farmOrange">{t.stat3Number}</p>
              <p className="text-xs sm:text-sm text-white/80 font-medium mt-1">{t.stat3Label}</p>
            </div>
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-xs">
              <p className="text-3xl sm:text-4xl font-extrabold text-farmOrange">{t.stat4Number}</p>
              <p className="text-xs sm:text-sm text-white/80 font-medium mt-1">{t.stat4Label}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section (Placeholder Content Clearly Marked) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-farmText">
            {t.testimonialsTitle}
          </h2>
          <p className="text-xs text-farmMuted">
            {t.testimonialsNote}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Testimonial 1 */}
          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-4">
            <div className="flex items-center gap-1 text-farmOrange">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="currentColor" />
              ))}
            </div>
            <p className="text-sm text-farmText italic leading-relaxed">
              "{t.test1Quote}"
            </p>
            <div className="pt-2 border-t border-farmBorder flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-farmGreenLight text-farmGreen font-bold flex items-center justify-center text-sm">
                BP
              </div>
              <div>
                <h4 className="text-sm font-bold text-farmText">{t.test1Author}</h4>
                <p className="text-xs text-farmMuted">{t.test1Role}</p>
              </div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-white rounded-3xl p-6 border border-farmBorder shadow-card space-y-4">
            <div className="flex items-center gap-1 text-farmOrange">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="currentColor" />
              ))}
            </div>
            <p className="text-sm text-farmText italic leading-relaxed">
              "{t.test2Quote}"
            </p>
            <div className="pt-2 border-t border-farmBorder flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-farmOrangeLight text-farmOrange font-bold flex items-center justify-center text-sm">
                SG
              </div>
              <div>
                <h4 className="text-sm font-bold text-farmText">{t.test2Author}</h4>
                <p className="text-xs text-farmMuted">{t.test2Role}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-farmText text-white/90 pt-12 pb-8 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10 text-xs">
          
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-farmGreen text-white">
                <Sprout size={18} />
              </div>
              <span className="font-extrabold text-lg text-white">Farm<span className="text-farmOrange">Go</span></span>
            </div>
            <p className="text-white/70 leading-relaxed">
              {t.tagline} Connecting regional Indian producers directly with retail vendors.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Marketplace</h4>
            <ul className="space-y-2 text-white/70">
              <li><button onClick={onExploreMarket} className="hover:text-white">Fresh Crop Listings</button></li>
              <li><button onClick={onOpenTransport} className="hover:text-white">Shared Transport Routes</button></li>
              <li><span className="text-white/50">APMC Mandi Benchmarks</span></li>
              <li><span className="text-white/50">Quality Grade Standards</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Farmer & Vendor Support</h4>
            <ul className="space-y-2 text-white/70">
              <li><button onClick={() => onSelectRole('farmer')} className="hover:text-white">Farmer Onboarding</button></li>
              <li><button onClick={() => onSelectRole('vendor')} className="hover:text-white">Vendor Portal</button></li>
              <li><span className="text-white/50">Voice Input Guide</span></li>
              <li><span className="text-white/50">Dispute & Guarantee Policy</span></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm mb-3">Regional Contact</h4>
            <p className="flex items-center gap-2 text-white/70">
              <MapPin size={13} className="text-farmOrange" /> APMC Nashik & Vashi Logistics Hubs
            </p>
            <p className="flex items-center gap-2 text-white/70">
              <Phone size={13} className="text-farmOrange" /> +91 1800 200 4567 (Kisan Toll-Free)
            </p>
            <p className="flex items-center gap-2 text-white/70">
              <Mail size={13} className="text-farmOrange" /> support@farmgo.in
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/50 gap-3">
          <p>© 2026 FarmGo Technologies India. All rights reserved.</p>
          <p>{t.footerText}</p>
        </div>
      </footer>

    </div>
  );
}
