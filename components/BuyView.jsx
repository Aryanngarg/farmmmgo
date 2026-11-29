'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { translations, CROPS } from '../lib/i18n';
import { haversineKm, getRouteDistanceKm, computeTransportEstimate } from '../lib/geo';
import { getCropImage, getQualityMeta, formatPhoneNumber, getWhatsAppUrl, FALLBACK_IMAGE } from '../lib/crops';
import { getLocalListings, updateLocalListingStock, addLocalBargain } from '../lib/store';
import { getMandiBenchmarkForCrop } from '../lib/mandiData';
import Card from './Card';
import Stars from './Stars';
import { 
  ShoppingBag, 
  MapPin, 
  Calendar, 
  Loader2, 
  ArrowRight, 
  TrendingUp, 
  Phone, 
  MessageCircle, 
  Sparkles, 
  Percent, 
  Sliders, 
  Send, 
  X, 
  Package, 
  Layers, 
  CheckCircle2, 
  Search,
  Filter,
  Eye,
  Info,
  Clock,
  ChevronRight
} from 'lucide-react';

export default function BuyView({ user, profile, lang = 'en', showToast, onOrderAccepted }) {
  const t = translations[lang] || translations.en;

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCropFilter, setSelectedCropFilter] = useState('All');
  const [selectedQualityFilter, setSelectedQualityFilter] = useState('All'); // 'All' | 'Grade A' | 'Grade B' | 'Grade C' | 'Organic'
  const [maxPriceFilter, setMaxPriceFilter] = useState(100);
  const [minQtyFilter, setMinQtyFilter] = useState(0);

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);

  // Per-card "How much vendor needs" quantity state
  const [neededQtyMap, setNeededQtyMap] = useState({});

  // Crop Details Page / Modal State (Feature 5 Detailed Page)
  const [detailsModal, setDetailsModal] = useState({
    open: false,
    listing: null,
    selectedImageIndex: 0
  });

  // Bargain Modal State
  const [bargainModal, setBargainModal] = useState({
    open: false,
    listing: null,
    neededQty: 100,
    offerPrice: '',
    note: '',
    vendorPhone: profile?.phone || '+91 98500 99887'
  });
  const [submittingBargain, setSubmittingBargain] = useState(false);

  const loadOpenListings = useCallback(async () => {
    try {
      setLoading(true);
      let listingsData = null;

      try {
        const res = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'open')
          .order('created_at', { ascending: false });

        if (!res.error && res.data && res.data.length > 0) {
          listingsData = res.data;
        }
      } catch {
        // fallback
      }

      if (!listingsData || listingsData.length === 0) {
        listingsData = getLocalListings().filter(l => l.status === 'open' && (l.stock_kg == null || l.stock_kg > 0));
      }

      const enriched = listingsData.map((item) => {
        const availableStock = item.stock_kg != null ? item.stock_kg : item.qty_kg;
        const mandiBench = getMandiBenchmarkForCrop(item.crop);

        return {
          ...item,
          stock_kg: availableStock,
          image_url: item.image_url || getCropImage(item.crop),
          quality: item.quality || 'Grade A',
          mandi_price: item.mandi_price || mandiBench.modalPriceKg,
          farmer_phone: item.farmer_phone || '+91 98231 45678',
          delivery_est: 'Tomorrow Morning 06:00 AM',
          farmer: {
            name: item.farmer_name || 'Suresh Patil (Farmer)',
            rating_avg: item.farmer_rating || 4.8,
            rating_count: item.farmer_rating_count || 14,
            village: item.village || 'Dindori, Nashik',
          },
        };
      });

      setListings(enriched);

      // Initialize needed quantities
      setNeededQtyMap((prev) => {
        const next = { ...prev };
        enriched.forEach((item) => {
          if (!next[item.id]) {
            const stock = item.stock_kg || 100;
            next[item.id] = Math.min(100, stock);
          }
        });
        return next;
      });
    } catch (err) {
      showToast(err.message || 'Error loading produce listings', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOpenListings();
  }, [loadOpenListings]);

  const handleSetNeededQty = (listingId, qty, maxStock) => {
    const validQty = Math.max(1, Math.min(maxStock, parseFloat(qty) || 1));
    setNeededQtyMap((prev) => ({ ...prev, [listingId]: validQty }));
  };

  // BUY NOW at Asking Price
  const handleBuyNow = async (listing) => {
    const requestedQty = neededQtyMap[listing.id] || Math.min(100, listing.stock_kg || 100);
    setAcceptingId(listing.id);

    try {
      const remainingStock = Math.max(0, (listing.stock_kg || listing.qty_kg) - requestedQty);
      updateLocalListingStock(listing.id, remainingStock);

      const orderPayload = {
        id: 'ord-' + Date.now(),
        listing_id: listing.id,
        farmer_id: listing.farmer_id || 'farmer-demo-id',
        farmer_name: listing.farmer?.name || 'Suresh Patil',
        farmer_phone: listing.farmer_phone,
        vendor_id: user?.id || 'vendor-demo-id',
        vendor_name: profile?.name || 'Metro Fresh Mart (Vendor)',
        vendor_phone: profile?.phone || '+91 98500 99887',
        crop: listing.crop,
        qty_kg: requestedQty,
        offer_price: listing.ask_price,
        quality: listing.quality,
        crop_image: listing.image_url,
        village: listing.village || 'Dindori, Nashik',
        destination: profile?.village || 'Nashik APMC Mandi',
        transport_est: 600,
        status: 'accepted',
        pickup_date: listing.pickup_date,
        created_at: new Date().toISOString()
      };

      try {
        await supabase.from('orders').insert([orderPayload]);
      } catch {
        // fallback
      }

      showToast(
        lang === 'hi'
          ? `ऑर्डर सफल! ${requestedQty} kg ${listing.crop} (₹${listing.ask_price}/kg) का ऑर्डर दर्ज हुआ।`
          : `Order placed! ${requestedQty} kg ${listing.crop} at ₹${listing.ask_price}/kg.`,
        'success'
      );

      setDetailsModal({ open: false, listing: null, selectedImageIndex: 0 });
      await loadOpenListings();
      if (onOrderAccepted) onOrderAccepted();
    } catch (err) {
      showToast(err.message || 'Error completing purchase', 'error');
    } finally {
      setAcceptingId(null);
    }
  };

  // Open Detailed Product Page / Modal (Feature 5)
  const handleOpenDetails = (listing) => {
    setDetailsModal({
      open: true,
      listing,
      selectedImageIndex: 0
    });
  };

  // Open Bargain Modal
  const handleOpenBargain = (listing) => {
    const currentNeed = neededQtyMap[listing.id] || Math.min(100, listing.stock_kg || 100);
    const suggestedOffer = Math.max(1, Math.round(listing.ask_price * 0.9));
    setBargainModal({
      open: true,
      listing,
      neededQty: currentNeed,
      offerPrice: String(suggestedOffer),
      note: '',
      vendorPhone: profile?.phone || '+91 98500 99887'
    });
  };

  // Submit Bargain Offer to Farmer
  const handleSubmitBargain = async (e) => {
    e.preventDefault();
    const { listing, neededQty, offerPrice, note, vendorPhone } = bargainModal;
    if (!listing || !offerPrice || !neededQty) return;

    setSubmittingBargain(true);
    const pOffer = parseFloat(offerPrice);
    const qReq = parseFloat(neededQty);
    const totalOffer = Math.round(pOffer * qReq);

    const bargainData = {
      id: 'b-' + Date.now(),
      listing_id: listing.id,
      farmer_id: listing.farmer_id || 'farmer-demo-id',
      vendor_id: user?.id || 'vendor-demo-id',
      vendor_name: profile?.name || 'Metro Fresh Mart (Vendor)',
      vendor_phone: vendorPhone || '+91 98500 99887',
      crop: listing.crop,
      quality: listing.quality || 'Grade A',
      requested_qty_kg: qReq,
      ask_price: listing.ask_price,
      offer_price: pOffer,
      counter_price: null,
      total_offer: totalOffer,
      note: note.trim() || 'Ready for quick morning pickup and prompt payment.',
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    try {
      await supabase.from('bargains').insert([bargainData]);
    } catch {
      // fallback
    }

    addLocalBargain(bargainData);
    setSubmittingBargain(false);
    setBargainModal(prev => ({ ...prev, open: false }));
    setDetailsModal(prev => ({ ...prev, open: false }));

    showToast(
      lang === 'hi'
        ? `मोलभाव प्रस्ताव भेजा गया! किसान को ₹${pOffer}/kg (${qReq} kg) का प्रस्ताव मिला है।`
        : `Bargain offer sent! Offered ₹${pOffer}/kg for ${qReq} kg to ${listing.farmer?.name || 'Farmer'}.`,
      'success'
    );
  };

  // Filter listings
  const filteredListings = listings.filter((l) => {
    const matchesSearch = l.crop.toLowerCase().includes(searchTerm.toLowerCase()) || (l.village || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCrop = selectedCropFilter === 'All' || l.crop === selectedCropFilter;
    const matchesQuality = selectedQualityFilter === 'All' || (selectedQualityFilter === 'Organic' ? l.is_organic : l.quality === selectedQualityFilter);
    const matchesPrice = l.ask_price <= maxPriceFilter;
    const matchesQty = (l.stock_kg || l.qty_kg) >= minQtyFilter;
    return matchesSearch && matchesCrop && matchesQuality && matchesPrice && matchesQty;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-7xl mx-auto font-poppins">
      
      {/* Search & Comprehensive Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-farmBorder shadow-card space-y-3.5">
        
        {/* Search input */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-3.5 text-farmMuted" />
          <input
            type="text"
            placeholder="Search crop name, village or APMC market (e.g. Tomato, Dindori, Nashik)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-farmBorder bg-farmBg text-xs font-medium focus:border-farmGreen focus:outline-none"
          />
        </div>

        {/* Horizontal Crop Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCropFilter('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCropFilter === 'All'
                ? 'bg-farmText text-white shadow-soft'
                : 'bg-farmBg border border-farmBorder text-farmMuted hover:bg-stone-100'
            }`}
          >
            {t.allCrops || 'All Crops'}
          </button>
          {CROPS.map((cropName) => (
            <button
              key={cropName}
              type="button"
              onClick={() => setSelectedCropFilter(cropName)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCropFilter === cropName
                  ? 'bg-farmText text-white shadow-soft'
                  : 'bg-farmBg border border-farmBorder text-farmMuted hover:bg-stone-100'
              }`}
            >
              {cropName}
            </button>
          ))}
        </div>

        {/* Quality Tiers & Freshness Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-t border-farmBorder pt-2.5">
          <span className="text-[10px] font-bold text-farmMuted uppercase tracking-wider pl-1 flex items-center gap-1">
            <Layers size={11} /> Quality:
          </span>
          {['All', 'Grade A', 'Grade B', 'Grade C', 'Organic'].map((qVal) => (
            <button
              key={qVal}
              type="button"
              onClick={() => setSelectedQualityFilter(qVal)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                selectedQualityFilter === qVal
                  ? 'bg-farmGreen text-white shadow-soft'
                  : 'bg-farmBg border border-farmBorder text-farmMuted hover:bg-stone-100'
              }`}
            >
              {qVal === 'Organic' ? '🌱 Organic Certified' : qVal}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-farmMuted px-1">
        <span>
          Showing <strong>{filteredListings.length}</strong> fresh harvest lots ready for dispatch
        </span>
        <span className="text-farmGreen font-bold flex items-center gap-1">
          <Sparkles size={12} /> Direct Farm Direct Pricing
        </span>
      </div>

      {loading ? (
        <div className="text-center py-16 text-farmMuted">
          <Loader2 size={24} className="animate-spin mx-auto text-farmGreen mb-2" />
          <p className="text-xs">Finding verified farm produce lots...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <Card className="text-center py-12 text-farmMuted bg-white border-farmBorder">
          <ShoppingBag size={36} className="mx-auto mb-2 text-farmGreen/40" />
          <p className="text-xs font-medium">No produce found matching your current filter.</p>
        </Card>
      ) : (
        /* PRODUCT CARDS RESPONSIVE GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredListings.map((item) => {
            const isAccepting = acceptingId === item.id;
            const availableStock = item.stock_kg != null ? item.stock_kg : item.qty_kg;
            const neededQty = neededQtyMap[item.id] || Math.min(100, availableStock);
            const subtotal = Math.round(neededQty * item.ask_price);
            const qualityMeta = getQualityMeta(item.quality);
            const priceDiff = item.ask_price - item.mandi_price;

            return (
              <Card key={item.id} className="p-0 overflow-hidden border-farmBorder hover:border-farmGreen/70 shadow-card bg-white transition-all flex flex-col justify-between">
                
                {/* 1. Crop Image Hero Banner */}
                <div className="relative h-44 w-full bg-stone-900 overflow-hidden group cursor-pointer" onClick={() => handleOpenDetails(item)}>
                  <img
                    src={item.image_url || getCropImage(item.crop)}
                    alt={item.crop}
                    onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 border backdrop-blur-md ${qualityMeta.badgeClass}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${qualityMeta.dotClass}`} />
                      <span>{item.quality || 'Grade A'}</span>
                    </span>

                    {item.is_organic && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-farmGreen text-white shadow-sm flex items-center gap-1 backdrop-blur-md">
                        🌱 Organic
                      </span>
                    )}
                  </div>

                  {/* Stock Badge */}
                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-farmText shadow-sm flex items-center gap-1 backdrop-blur-md">
                      <Package size={11} className="text-farmGreen" />
                      <span>{availableStock} kg In Stock</span>
                    </span>
                  </div>

                  {/* Bottom Image Info */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight text-white drop-shadow-xs">
                        {item.crop}
                      </h3>
                      <p className="text-[11px] text-stone-200 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} className="text-emerald-400" />
                        <span>{item.village || 'Dindori, Nashik'} • 18 km</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-extrabold text-farmOrange drop-shadow-xs leading-tight">
                        ₹{item.ask_price}
                        <span className="text-xs text-stone-200 font-normal"> /kg</span>
                      </div>
                      <p className="text-[10px] text-stone-300">Mandi: ₹{item.mandi_price}/kg</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                  
                  {/* Farmer Info & Direct Contact */}
                  <div className="bg-farmBg rounded-xl p-2.5 border border-farmBorder flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-farmText">{item.farmer?.name || 'Farmer'}</span>
                        <Stars rating={item.farmer?.rating_avg || 4.8} count={item.farmer?.rating_count || 12} size={11} />
                      </div>
                      <p className="text-[10px] text-farmMuted mt-0.5 flex items-center gap-1">
                        <Clock size={10} className="text-farmGreen" />
                        <span>Pickup: {item.pickup_date}</span>
                      </p>
                    </div>

                    {/* Quick Caller */}
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${formatPhoneNumber(item.farmer_phone)}`}
                        className="p-1.5 rounded-lg bg-white border border-farmBorder hover:bg-farmGreenLight text-farmText"
                        title="Call"
                      >
                        <Phone size={12} className="text-farmGreen" />
                      </a>
                      <a
                        href={getWhatsAppUrl(
                          item.farmer_phone,
                          `Hello, I am interested in your ${availableStock}kg ${item.crop} on FarmGo.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                        title="WhatsApp"
                      >
                        <MessageCircle size={12} className="text-emerald-600" />
                      </a>
                    </div>
                  </div>

                  {/* Quantity Needed Selector */}
                  <div className="bg-stone-50 rounded-xl p-3 border border-stone-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-farmText flex items-center gap-1">
                        <Sliders size={12} className="text-farmGreen" /> Quantity You Need (kg)
                      </span>
                      <span className="text-farmMuted">Max: {availableStock} kg</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetNeededQty(item.id, neededQty - 25, availableStock)}
                        className="w-8 h-8 rounded-lg bg-white border border-stone-300 font-bold hover:bg-stone-100 text-center"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={availableStock}
                        value={neededQty}
                        onChange={(e) => handleSetNeededQty(item.id, e.target.value, availableStock)}
                        className="flex-1 h-8 px-2 text-center font-bold text-xs rounded-lg border border-stone-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetNeededQty(item.id, neededQty + 25, availableStock)}
                        className="w-8 h-8 rounded-lg bg-white border border-stone-300 font-bold hover:bg-stone-100 text-center"
                      >
                        +
                      </button>
                    </div>

                    <div className="pt-1.5 border-t border-stone-200 flex items-center justify-between text-xs">
                      <span className="text-farmMuted">{neededQty} kg × ₹{item.ask_price}</span>
                      <span className="font-bold text-farmGreen text-sm">₹{subtotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Dual Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenBargain(item)}
                      className="h-11 bg-white hover:bg-farmGreenLight text-farmGreen border-2 border-farmGreen font-bold rounded-xl flex items-center justify-center gap-1 text-xs transition-transform active:scale-95"
                    >
                      <Percent size={13} />
                      <span>{t.makeAnOffer}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isAccepting}
                      onClick={() => handleBuyNow(item)}
                      className="h-11 bg-farmOrange hover:bg-farmOrangeHover text-farmText font-bold rounded-xl flex items-center justify-center gap-1 text-xs shadow-soft transition-transform active:scale-95 disabled:opacity-60"
                    >
                      {isAccepting ? <Loader2 size={15} className="animate-spin" /> : <span>{t.placeOrder}</span>}
                    </button>
                  </div>

                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* DETAILED CROP PRODUCT PAGE / MODAL (Feature 5) */}
      {detailsModal.open && detailsModal.listing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-modal border border-farmBorder space-y-5 animate-scale-in my-8">
            
            <div className="flex items-center justify-between pb-3 border-b border-farmBorder">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-farmGreenLight rounded-xl text-farmGreen">
                  <Sprout size={18} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-farmText">
                    {detailsModal.listing.crop} — Full Harvest Details
                  </h3>
                  <p className="text-[11px] text-farmMuted">Farm lot verification and direct supplier profile</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModal({ open: false, listing: null, selectedImageIndex: 0 })}
                className="p-1 rounded-full text-stone-400 hover:bg-stone-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Crop Image Gallery */}
            <div className="space-y-2">
              <div className="relative h-60 w-full rounded-2xl overflow-hidden bg-stone-900">
                <img
                  src={detailsModal.listing.image_url}
                  alt={detailsModal.listing.crop}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-farmText shadow-sm">
                    ⭐ {detailsModal.listing.quality}
                  </span>
                  {detailsModal.listing.is_organic && (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-farmGreen text-white shadow-sm">
                      🌱 100% Organic
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Detailed Spec Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-farmBg rounded-xl border border-farmBorder">
                <span className="text-farmMuted text-[10px] uppercase font-bold block">Asking Rate</span>
                <span className="text-lg font-bold text-farmGreen">₹{detailsModal.listing.ask_price}/kg</span>
              </div>
              <div className="p-3 bg-farmBg rounded-xl border border-farmBorder">
                <span className="text-farmMuted text-[10px] uppercase font-bold block">APMC Mandi</span>
                <span className="text-lg font-bold text-farmText">₹{detailsModal.listing.mandi_price}/kg</span>
              </div>
              <div className="p-3 bg-farmBg rounded-xl border border-farmBorder">
                <span className="text-farmMuted text-[10px] uppercase font-bold block">Available Stock</span>
                <span className="text-lg font-bold text-farmText">{detailsModal.listing.stock_kg} kg</span>
              </div>
              <div className="p-3 bg-farmBg rounded-xl border border-farmBorder">
                <span className="text-farmMuted text-[10px] uppercase font-bold block">Pickup Date</span>
                <span className="text-xs font-bold text-farmText mt-1 block">{detailsModal.listing.pickup_date}</span>
              </div>
            </div>

            {/* Farmer Profile & Contact Card */}
            <div className="bg-farmGreenLight p-4 rounded-2xl border border-farmGreen/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-farmGreen block">Cultivator Profile</span>
                <h4 className="text-sm font-bold text-farmText">{detailsModal.listing.farmer?.name}</h4>
                <p className="text-xs text-farmMuted flex items-center gap-1 mt-0.5">
                  <MapPin size={12} className="text-farmGreen" />
                  <span>{detailsModal.listing.village} (Approx 18 km)</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${formatPhoneNumber(detailsModal.listing.farmer_phone)}`}
                  className="py-2 px-3 rounded-xl bg-white border border-farmBorder font-semibold text-xs text-farmText flex items-center gap-1.5 shadow-xs"
                >
                  <Phone size={13} className="text-farmGreen" />
                  <span>Call Farmer</span>
                </a>
                <a
                  href={getWhatsAppUrl(detailsModal.listing.farmer_phone, `Hello ${detailsModal.listing.farmer?.name}, inquiring about your ${detailsModal.listing.crop}...`)}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 rounded-xl bg-emerald-600 font-semibold text-xs text-white flex items-center gap-1.5 shadow-xs"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Dual CTAs in detailed modal */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleOpenBargain(detailsModal.listing)}
                className="py-3 rounded-2xl border-2 border-farmGreen text-farmGreen font-bold text-xs hover:bg-farmGreenLight transition-all text-center flex items-center justify-center gap-1.5"
              >
                <Percent size={14} />
                <span>{t.makeAnOffer}</span>
              </button>

              <button
                type="button"
                onClick={() => handleBuyNow(detailsModal.listing)}
                className="py-3 rounded-2xl bg-farmOrange hover:bg-farmOrangeHover text-farmText font-bold text-xs shadow-soft transition-all text-center flex items-center justify-center gap-1.5"
              >
                <span>{t.placeOrder} (₹{detailsModal.listing.ask_price * (neededQtyMap[detailsModal.listing.id] || 100)})</span>
                <ArrowRight size={14} />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* BARGAIN MODAL */}
      {bargainModal.open && bargainModal.listing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-modal border border-farmBorder space-y-4">
            
            <div className="flex items-center justify-between pb-2 border-b border-farmBorder">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-farmOrangeLight rounded-xl text-farmOrange">
                  <Percent size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-farmText">{t.makeAnOffer}</h3>
                  <p className="text-[11px] text-farmMuted">Direct farmer bargain proposal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBargainModal(prev => ({ ...prev, open: false }))}
                className="p-1 rounded-full text-stone-400 hover:bg-stone-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitBargain} className="space-y-3.5 text-xs">
              
              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Quantity You Need (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  max={bargainModal.listing.stock_kg || 500}
                  step="any"
                  required
                  value={bargainModal.neededQty}
                  onChange={(e) => setBargainModal(prev => ({ ...prev, neededQty: e.target.value }))}
                  className="w-full h-11 px-3 rounded-xl border border-farmBorder font-bold text-farmText"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Proposed Price (₹/kg) [Ask: ₹{bargainModal.listing.ask_price}/kg]
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="any"
                  required
                  value={bargainModal.offerPrice}
                  onChange={(e) => setBargainModal(prev => ({ ...prev, offerPrice: e.target.value }))}
                  className="w-full h-11 px-3 rounded-xl border border-farmBorder text-sm font-bold text-farmGreen"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Note to Farmer (e.g. Bulk purchase, instant pickup)
                </label>
                <input
                  type="text"
                  value={bargainModal.note}
                  onChange={(e) => setBargainModal(prev => ({ ...prev, note: e.target.value }))}
                  placeholder="e.g. Regular weekly order, morning cash payment"
                  className="w-full h-10 px-3 rounded-xl border border-farmBorder"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Your Phone Number (For Farmer to respond)
                </label>
                <input
                  type="tel"
                  required
                  value={bargainModal.vendorPhone}
                  onChange={(e) => setBargainModal(prev => ({ ...prev, vendorPhone: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-farmBorder font-semibold"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setBargainModal(prev => ({ ...prev, open: false }))}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBargain}
                  className="flex-2 py-2.5 bg-farmGreen hover:bg-farmGreenHover text-white font-bold rounded-xl shadow-soft"
                >
                  {submittingBargain ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Send Bargain Offer'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
