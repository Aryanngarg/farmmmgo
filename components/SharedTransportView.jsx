'use client';

import { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Calendar, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Percent, 
  Info, 
  AlertCircle,
  Plus,
  Phone,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  Loader2
} from 'lucide-react';
import { translations } from '../lib/i18n';
import { getSharedPools, joinSharedPool } from '../lib/transport';
import Card from './Card';

export default function SharedTransportView({ user, profile, lang = 'en', showToast }) {
  const t = translations[lang] || translations.en;
  const [pools, setPools] = useState(() => getSharedPools());
  const [expandedPoolId, setExpandedPoolId] = useState(pools[0]?.id || null);
  
  // Join Pool Modal State
  const [joinModal, setJoinModal] = useState({
    open: false,
    pool: null,
    crop: 'Tomato',
    weightKg: 250,
    farmerName: profile?.name || 'Suresh Patil',
    village: profile?.village || 'Mohadi, Dindori'
  });
  const [submittingJoin, setSubmittingJoin] = useState(false);

  const handleOpenJoin = (pool) => {
    setJoinModal({
      open: true,
      pool,
      crop: 'Tomato',
      weightKg: 250,
      farmerName: profile?.name || 'Suresh Patil (Farmer)',
      village: profile?.village || 'Mohadi, Dindori'
    });
  };

  const handleConfirmJoin = (e) => {
    e.preventDefault();
    if (!joinModal.pool) return;
    setSubmittingJoin(true);

    const updated = joinSharedPool(
      joinModal.pool.id,
      joinModal.farmerName,
      joinModal.village,
      joinModal.crop,
      joinModal.weightKg
    );

    setPools(updated);
    setSubmittingJoin(false);
    setJoinModal(prev => ({ ...prev, open: false }));

    showToast(
      lang === 'hi' 
        ? `साझा गाड़ी में ${joinModal.weightKg} kg माल बुक हो गया! भाड़ा बचत सक्रिय।` 
        : `Successfully joined ${joinModal.pool.routeName}! Saved up to 65% on freight.`,
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto font-poppins">
      
      {/* Header Banner */}
      <div className="bg-farmGreen text-white rounded-3xl p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-60 h-60 rounded-full bg-white/10 filter blur-xl pointer-events-none" />
        
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs">
            <Truck size={14} className="text-farmOrange" />
            <span>FarmGo Pooled Logistics Engine</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.sharedTransportTitle}
          </h1>

          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {t.sharedTransportSubtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-white/90">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Standard Regional Vehicle Rates
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Shared Trip Cost Splitting
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-farmOrange" /> Doorstep Farm Pickups
            </span>
          </div>
        </div>
      </div>

      {/* Visual Cost Comparison Highlight Card */}
      <Card className="border-farmBorder p-5 sm:p-6 bg-white shadow-card">
        <h2 className="text-sm font-bold text-farmText uppercase tracking-wider mb-4 flex items-center gap-2">
          <Percent size={16} className="text-farmGreen" />
          <span>Freight Cost Comparison: Solo Truck vs. FarmGo Shared Load</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          
          {/* Solo Option */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase">Solo Private Booking</span>
            <p className="text-2xl font-bold text-stone-700">₹1,800</p>
            <p className="text-xs text-stone-500">
              1 Farmer pays entire Bolero trip freight alone even if vehicle is half-empty.
            </p>
          </div>

          {/* FarmGo Shared Option */}
          <div className="p-4 rounded-2xl bg-farmGreenLight border-2 border-farmGreen space-y-2 relative">
            <span className="absolute -top-3 right-4 px-2 py-0.5 rounded-full bg-farmGreen text-white text-[10px] font-bold uppercase shadow-xs">
              Recommended
            </span>
            <span className="text-[11px] font-bold text-farmGreen uppercase">FarmGo Shared Pool</span>
            <p className="text-2xl font-bold text-farmGreen">₹600 <span className="text-xs font-normal text-farmMuted">/ farmer</span></p>
            <p className="text-xs text-farmGreen font-medium">
              3 Nearby farmers share vehicle space on the same APMC route.
            </p>
          </div>

          {/* Net Savings */}
          <div className="p-4 rounded-2xl bg-farmOrangeLight border border-farmOrange/40 space-y-2 text-center md:text-left">
            <span className="text-[11px] font-bold text-farmOrangeHover uppercase">Net Farmer Savings</span>
            <p className="text-3xl font-extrabold text-farmOrange">Save ₹1,200</p>
            <p className="text-xs text-farmText font-medium">
              67% lower logistics expense directly increases farmer net harvest profit!
            </p>
          </div>

        </div>
      </Card>

      {/* Active Compatible Shared Loads List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-base font-bold text-farmText">
              {t.compatibleLoadsTitle}
            </h2>
            <p className="text-xs text-farmMuted">
              Vehicles scheduled for tomorrow and day-after with open capacity
            </p>
          </div>
          <span className="text-xs font-bold text-farmGreen bg-farmGreenLight px-3 py-1 rounded-full border border-farmGreen/20">
            {pools.length} Active Routes
          </span>
        </div>

        <div className="space-y-4">
          {pools.map((pool) => {
            const isExpanded = expandedPoolId === pool.id;
            const capacityPercent = Math.round((pool.bookedKg / pool.maxCapacityKg) * 100);
            const remainingKg = Math.max(0, pool.maxCapacityKg - pool.bookedKg);

            return (
              <Card key={pool.id} className="p-0 border-farmBorder overflow-hidden shadow-card transition-all">
                
                {/* Pool Header Bar */}
                <div className="p-4 sm:p-5 bg-white space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-farmGreenLight text-farmGreen border border-farmGreen/20">
                          {pool.departureTime}
                        </span>
                        <h3 className="text-base font-bold text-farmText">
                          {pool.routeName}
                        </h3>
                      </div>
                      <p className="text-xs text-farmMuted flex items-center gap-1.5">
                        <MapPin size={13} className="text-farmGreen" />
                        <span>Destination: <strong>{pool.destination}</strong> ({pool.totalTripDistanceKm} km)</span>
                      </p>
                    </div>

                    <div className="flex items-center sm:text-right gap-3">
                      <div>
                        <span className="text-[11px] text-farmMuted block">Per-Farmer Share:</span>
                        <span className="text-xl font-bold text-farmGreen">
                          ₹{pool.participatingFarmers[0]?.sharedShare || 600}
                        </span>
                        <span className="text-[10px] text-stone-400 block line-through">₹{pool.totalTripCost} solo</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenJoin(pool)}
                        className="py-2.5 px-4 bg-farmOrange hover:bg-farmOrangeHover text-farmText font-bold text-xs rounded-xl shadow-xs transition-transform active:scale-95 flex items-center gap-1.5"
                      >
                        <Plus size={14} />
                        <span>{t.joinPoolCTA}</span>
                      </button>
                    </div>

                  </div>

                  {/* Vehicle Capacity Progress Gauge */}
                  <div className="space-y-1.5 pt-2 border-t border-farmBorder">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-farmMuted flex items-center gap-1.5">
                        <Truck size={14} className="text-farmGreen" />
                        <span>{pool.vehicleType} ({pool.vehicleReg})</span>
                      </span>
                      <span className="font-bold text-farmText">
                        {pool.bookedKg} / {pool.maxCapacityKg} kg ({capacityPercent}% Booked • {remainingKg} kg Space Left)
                      </span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          capacityPercent > 80 ? 'bg-amber-500' : 'bg-farmGreen'
                        }`}
                        style={{ width: `${capacityPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Toggle Waypoints Details */}
                  <div className="pt-1 flex items-center justify-between text-xs text-farmGreen">
                    <button
                      type="button"
                      onClick={() => setExpandedPoolId(isExpanded ? null : pool.id)}
                      className="font-bold hover:underline flex items-center gap-1"
                    >
                      <span>{isExpanded ? 'Hide Route Waypoints & Farmers' : 'View Waypoints & Participating Farmers'}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <div className="flex items-center gap-2 text-farmMuted text-[11px]">
                      <span>Driver: <strong>{pool.driverName}</strong></span>
                      <a href={`tel:${pool.driverPhone}`} className="text-farmGreen hover:underline flex items-center gap-0.5">
                        <Phone size={10} /> Call
                      </a>
                    </div>
                  </div>
                </div>

                {/* Expanded Route Waypoints & Participating Farmers */}
                {isExpanded && (
                  <div className="bg-farmBg p-4 sm:p-5 border-t border-farmBorder space-y-4">
                    
                    {/* Waypoint Steps */}
                    <div>
                      <h4 className="text-xs font-bold text-farmText uppercase tracking-wider mb-2.5">
                        Route Stops & Pickup Waypoints
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {pool.waypoints.map((wp, idx) => (
                          <div key={idx} className="bg-white p-3 rounded-2xl border border-farmBorder space-y-1 relative">
                            <span className="text-[10px] font-bold text-farmGreen bg-farmGreenLight px-2 py-0.5 rounded-full">
                              Stop #{idx + 1} • {wp.time}
                            </span>
                            <h5 className="text-xs font-bold text-farmText mt-1">{wp.village}</h5>
                            <p className="text-[11px] text-farmMuted">{wp.farmerName}</p>
                            <p className="text-[10px] text-farmGreen font-semibold">{wp.crop}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Participating Farmers & Individual Breakdown Table */}
                    <div>
                      <h4 className="text-xs font-bold text-farmText uppercase tracking-wider mb-2.5">
                        Farmer Weight & Expense Breakdown (Trip Total: ₹{pool.totalTripCost})
                      </h4>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left bg-white rounded-2xl border border-farmBorder overflow-hidden">
                          <thead className="bg-stone-50 border-b border-farmBorder text-farmMuted font-semibold">
                            <tr>
                              <th className="py-2.5 px-3">Farmer</th>
                              <th className="py-2.5 px-3">Village Stop</th>
                              <th className="py-2.5 px-3">Weight</th>
                              <th className="py-2.5 px-3">Solo Cost</th>
                              <th className="py-2.5 px-3 text-farmGreen">Shared Cost</th>
                              <th className="py-2.5 px-3 text-farmOrange font-bold">Net Savings</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-farmBorder">
                            {pool.participatingFarmers.map((f) => (
                              <tr key={f.id} className="hover:bg-farmBg/60">
                                <td className="py-2 px-3 font-bold text-farmText">{f.name}</td>
                                <td className="py-2 px-3 text-farmMuted">{f.village}</td>
                                <td className="py-2 px-3 font-semibold">{f.weightKg} kg</td>
                                <td className="py-2 px-3 text-stone-400 line-through">₹{f.individualCost}</td>
                                <td className="py-2 px-3 font-bold text-farmGreen">₹{f.sharedShare}</td>
                                <td className="py-2 px-3 font-bold text-farmOrange">+₹{f.savings} saved</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

              </Card>
            );
          })}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-stone-100 border border-stone-200 text-xs text-farmMuted flex items-start gap-2">
        <Info size={16} className="text-farmGreen flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t.transportDisclaimer} Transparent cost division ensures all participating farmers along the corridor pay proportional shared shares.
        </p>
      </div>

      {/* JOIN SHARED LOAD MODAL */}
      {joinModal.open && joinModal.pool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-modal border border-farmBorder space-y-4">
            
            <div className="flex items-center justify-between pb-2 border-b border-farmBorder">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-farmGreenLight rounded-xl text-farmGreen">
                  <Truck size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-farmText">Book Shared Transport Slot</h3>
                  <p className="text-[11px] text-farmMuted">{joinModal.pool.routeName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setJoinModal(prev => ({ ...prev, open: false }))}
                className="p-1 rounded-full hover:bg-stone-100 text-stone-400"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmJoin} className="space-y-3.5 text-xs">
              
              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Farmer Name
                </label>
                <input
                  type="text"
                  required
                  value={joinModal.farmerName}
                  onChange={(e) => setJoinModal(prev => ({ ...prev, farmerName: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-farmBorder font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Pickup Farm Location / Village
                </label>
                <input
                  type="text"
                  required
                  value={joinModal.village}
                  onChange={(e) => setJoinModal(prev => ({ ...prev, village: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-farmBorder font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                    Crop Type
                  </label>
                  <input
                    type="text"
                    required
                    value={joinModal.crop}
                    onChange={(e) => setJoinModal(prev => ({ ...prev, crop: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-farmBorder font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                    Weight to Load (kg)
                  </label>
                  <input
                    type="number"
                    min="20"
                    max="1000"
                    required
                    value={joinModal.weightKg}
                    onChange={(e) => setJoinModal(prev => ({ ...prev, weightKg: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-farmBorder font-bold text-farmGreen"
                  />
                </div>
              </div>

              {/* Estimated Split Preview */}
              <div className="bg-farmGreenLight p-3 rounded-xl border border-farmGreen/20 space-y-1">
                <div className="flex justify-between font-bold text-farmText">
                  <span>Your Shared Freight:</span>
                  <span className="text-farmGreen font-extrabold text-sm">
                    ₹{Math.round(joinModal.pool.totalTripCost / (joinModal.pool.participatingFarmers.length + 1))}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-farmMuted">
                  <span>Solo Truck Cost was:</span>
                  <span className="line-through">₹{Math.round(joinModal.pool.totalTripCost * 0.85)}</span>
                </div>
                <p className="text-[10px] text-farmGreen font-bold pt-1 border-t border-farmGreen/20">
                  ⚡ You save ~₹{Math.round(joinModal.pool.totalTripCost * 0.85 - (joinModal.pool.totalTripCost / (joinModal.pool.participatingFarmers.length + 1)))} on this trip!
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setJoinModal(prev => ({ ...prev, open: false }))}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 font-semibold text-stone-600 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingJoin}
                  className="flex-2 py-2.5 bg-farmGreen hover:bg-farmGreenHover text-white font-bold rounded-xl shadow-xs transition-transform active:scale-95"
                >
                  {submittingJoin ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Confirm Shared Booking'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
