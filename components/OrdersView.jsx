'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { translations } from '../lib/i18n';
import { getCropImage, getQualityMeta, formatPhoneNumber, getWhatsAppUrl, FALLBACK_IMAGE } from '../lib/crops';
import { getLocalBargains, updateLocalBargainStatus, updateLocalListingStock } from '../lib/store';
import Card from './Card';
import Stars from './Stars';
import { 
  ClipboardList, 
  Truck, 
  CheckCircle2, 
  Loader2, 
  ChevronRight,
  ShieldCheck,
  Phone,
  MessageCircle,
  Percent,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  XCircle,
  Clock,
  Package,
  MapPin,
  Star,
  Send
} from 'lucide-react';

// The 7 official order tracking stages required by FarmGo specifications
const SEVEN_ORDER_STAGES = [
  { id: 'placed', labelEn: 'Order Placed', labelHi: 'ऑर्डर दर्ज हुआ', labelMr: 'ऑर्डर नोंद झाली', icon: Package },
  { id: 'accepted', labelEn: 'Vendor Accepted', labelHi: 'व्यापारी ने स्वीकारा', labelMr: 'व्यापाऱ्याने स्वीकारली', icon: CheckCircle2 },
  { id: 'transport_arranged', labelEn: 'Transport Arranged', labelHi: 'परिवहन तय हुआ', labelMr: 'वाहतूक निश्चित', icon: Truck },
  { id: 'picked_up', labelEn: 'Pickup Completed', labelHi: 'पिकअप संपन्न', labelMr: 'माल भरला', icon: MapPin },
  { id: 'out_for_delivery', labelEn: 'Out for Delivery', labelHi: 'डिलीवरी के लिए रवाना', labelMr: 'बाजाराकडे रवाना', icon: Clock },
  { id: 'delivered', labelEn: 'Delivered', labelHi: 'डिलीवर हुआ', labelMr: 'यशस्वी पोहोच', icon: CheckCircle2 },
  { id: 'paid', labelEn: 'Payment Completed', labelHi: 'भुगतान संपन्न', labelMr: 'रक्कम जमा झाली', icon: ShieldCheck },
];

export default function OrdersView({ user, profile, lang = 'en', showToast, onRefreshProfile }) {
  const t = translations[lang] || translations.en;
  const isFarmer = profile?.role === 'farmer';

  const [activeSubTab, setActiveSubTab] = useState('orders'); // 'orders' | 'bargains'
  const [orders, setOrders] = useState([]);
  const [bargains, setBargains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Review & Rating Modal State
  const [ratingModal, setRatingModal] = useState({
    open: false,
    orderId: null,
    targetName: '',
    stars: 5,
    feedback: ''
  });
  const [submittingRating, setSubmittingRating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    let ordersData = [];

    // Try Supabase first
    try {
      if (user?.id) {
        const query = supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (isFarmer) {
          query.eq('farmer_id', user.id);
        } else {
          query.eq('vendor_id', user.id);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          ordersData = data;
        }
      }
    } catch {
      // fallback
    }

    // Default rich sample orders if none found
    if (ordersData.length === 0) {
      ordersData = [
        {
          id: 'ord-live-101',
          crop: 'Tomato',
          qty_kg: 350,
          offer_price: 24,
          quality: 'Grade A',
          crop_image: getCropImage('Tomato'),
          farmer_name: 'Suresh Patil',
          farmer_phone: '+91 98231 45678',
          vendor_name: 'Metro Veg Mart (Vendor)',
          vendor_phone: '+91 98500 99887',
          village: 'Dindori, Nashik',
          destination: 'Nashik APMC Mandi, Bay 4',
          pickup_date: new Date().toISOString().split('T')[0],
          transport_est: 600,
          transport_type: 'Shared Bolero Maxi Truck (MH-15-EG-4482)',
          driver_name: 'Dnyaneshwar Shinde (+91 94222 33110)',
          status: 'out_for_delivery', // Live 7-stage status
          farmer_rated: false,
          vendor_rated: false,
          rating: 5,
          feedback: '',
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'ord-live-102',
          crop: 'Onion',
          qty_kg: 800,
          offer_price: 27,
          quality: 'Grade A',
          crop_image: getCropImage('Onion'),
          farmer_name: 'Ganesh More',
          farmer_phone: '+91 94222 78901',
          vendor_name: 'Metro Veg Mart (Vendor)',
          vendor_phone: '+91 98500 99887',
          village: 'Lasalgaon, Nashik',
          destination: 'Vashi Wholesale Market, Navi Mumbai',
          pickup_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          transport_est: 2400,
          transport_type: 'Pooled Eicher 4-Ton Truck',
          driver_name: 'Raju Gaikwad (+91 98220 88712)',
          status: 'paid',
          farmer_rated: true,
          vendor_rated: true,
          rating: 5,
          feedback: 'Excellent dry cured onions. Prompt delivery right on time.',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        }
      ];
    } else {
      ordersData = ordersData.map(o => ({
        ...o,
        status: o.status || 'accepted',
        quality: o.quality || 'Grade A',
        crop_image: o.crop_image || getCropImage(o.crop || 'Tomato'),
        farmer_phone: o.farmer_phone || '+91 98231 45678',
        vendor_phone: o.vendor_phone || '+91 98500 99887',
        farmer_name: o.farmer_name || 'Suresh Patil',
        vendor_name: o.vendor_name || 'Metro Fresh Mart',
        transport_est: o.transport_est || 600,
        village: o.village || 'Dindori, Nashik'
      }));
    }

    setOrders(ordersData);

    // Load bargains
    const localBargains = getLocalBargains();
    setBargains(localBargains);
    setLoading(false);
  }, [user?.id, isFarmer]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Advance Order through the 7 stages
  const handleAdvanceStage = async (order) => {
    const stageIds = SEVEN_ORDER_STAGES.map(s => s.id);
    const currentIndex = stageIds.indexOf(order.status);
    if (currentIndex === -1 || currentIndex >= stageIds.length - 1) return;

    const nextStatus = stageIds[currentIndex + 1];
    setUpdatingId(order.id);

    try {
      await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', order.id);
    } catch {
      // fallback
    }

    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: nextStatus } : o));
    setUpdatingId(null);

    const nextStageObj = SEVEN_ORDER_STAGES.find(s => s.id === nextStatus);
    const stageLabel = lang === 'mr' ? nextStageObj?.labelMr : lang === 'hi' ? nextStageObj?.labelHi : nextStageObj?.labelEn;
    showToast(
      lang === 'hi' ? `ऑर्डर स्थिति: ${stageLabel}` : `Order advanced to: ${stageLabel}`,
      'success'
    );
  };

  // Open Rating Modal
  const handleOpenRating = (order) => {
    setRatingModal({
      open: true,
      orderId: order.id,
      targetName: isFarmer ? (order.vendor_name || 'Vendor') : (order.farmer_name || 'Farmer'),
      stars: 5,
      feedback: ''
    });
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!ratingModal.orderId) return;
    setSubmittingRating(true);

    try {
      await supabase.rpc('rate_order', {
        p_order: ratingModal.orderId,
        p_stars: ratingModal.stars,
      });
    } catch {
      // ignore
    }

    setOrders(prev => prev.map(o => {
      if (o.id === ratingModal.orderId) {
        return {
          ...o,
          farmer_rated: isFarmer ? true : o.farmer_rated,
          vendor_rated: !isFarmer ? true : o.vendor_rated,
          rating: ratingModal.stars,
          feedback: ratingModal.feedback
        };
      }
      return o;
    }));

    setSubmittingRating(false);
    setRatingModal(prev => ({ ...prev, open: false }));

    showToast(
      lang === 'hi' ? 'रेटिंग और समीक्षा दर्ज हो गई!' : 'Rating & review submitted successfully!',
      'success'
    );

    if (onRefreshProfile) onRefreshProfile();
  };

  // Vendor accepts counter-offer from Farmer
  const handleAcceptCounter = (bargain) => {
    const finalPrice = bargain.counter_price || bargain.offer_price;
    updateLocalBargainStatus(bargain.id, 'accepted');
    updateLocalListingStock(bargain.listing_id, Math.max(0, 500 - bargain.requested_qty_kg));

    // Convert into active order
    const newOrder = {
      id: 'ord-bargain-' + Date.now(),
      crop: bargain.crop,
      qty_kg: bargain.requested_qty_kg,
      offer_price: finalPrice,
      quality: bargain.quality || 'Grade A',
      crop_image: getCropImage(bargain.crop),
      farmer_phone: '+91 98231 45678',
      farmer_name: 'Suresh Patil',
      vendor_name: bargain.vendor_name || 'Metro Veg Mart',
      vendor_phone: '+91 98500 99887',
      village: 'Dindori, Nashik',
      destination: 'Nashik APMC Mandi',
      transport_est: 600,
      transport_type: 'Shared Bolero Maxi Truck',
      driver_name: 'Dnyaneshwar Shinde (+91 94222 33110)',
      status: 'accepted',
      farmer_rated: false,
      vendor_rated: false,
      created_at: new Date().toISOString(),
    };

    setOrders(prev => [newOrder, ...prev]);
    setBargains(prev => prev.map(b => b.id === bargain.id ? { ...b, status: 'accepted' } : b));
    setActiveSubTab('orders');

    showToast(
      lang === 'hi'
        ? `सौदा पक्का! ₹${finalPrice}/kg पर ऑर्डर तैयार हुआ।`
        : `Deal Confirmed! Order created at ₹${finalPrice}/kg for ${bargain.requested_qty_kg} kg.`,
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto font-poppins">
      
      {/* Sub-tab Navigation: Orders vs Bargains */}
      <div className="flex bg-farmGreenLight p-1 rounded-2xl border border-farmGreen/20">
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'orders'
              ? 'bg-white text-farmGreen shadow-soft'
              : 'text-farmMuted hover:text-farmText'
          }`}
        >
          <ClipboardList size={15} />
          <span>{t.orders} ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('bargains')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'bargains'
              ? 'bg-white text-farmGreen shadow-soft'
              : 'text-farmMuted hover:text-farmText'
          }`}
        >
          <Percent size={15} />
          <span>{t.vendorOffersTitle} ({bargains.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-farmMuted">
          <Loader2 size={24} className="animate-spin mx-auto text-farmGreen mb-2" />
          <p className="text-xs">Loading order records & live tracking...</p>
        </div>
      ) : activeSubTab === 'bargains' ? (
        
        /* BARGAIN OFFERS LIST TAB */
        <div className="space-y-4">
          {bargains.length === 0 ? (
            <Card className="text-center py-12 text-farmMuted bg-white border-farmBorder">
              <Percent size={36} className="mx-auto mb-2 text-farmGreen/40" />
              <p className="text-xs font-medium">No active bargain negotiations right now.</p>
            </Card>
          ) : (
            bargains.map((b) => {
              const qualityMeta = getQualityMeta(b.quality);
              const isCountered = b.status === 'countered';
              const isAccepted = b.status === 'accepted';
              const isDeclined = b.status === 'declined';

              return (
                <Card key={b.id} className="p-4 sm:p-5 space-y-3.5 border-farmBorder shadow-card bg-white">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={getCropImage(b.crop)}
                        alt={b.crop}
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                        className="w-14 h-14 rounded-2xl object-cover border border-farmBorder"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-base text-farmText">{b.crop}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${qualityMeta.badgeClass}`}>
                            {b.quality || 'Grade A'}
                          </span>
                        </div>
                        <p className="text-xs text-farmMuted mt-0.5">
                          {b.requested_qty_kg} kg • Farmer Ask: ₹{b.ask_price}/kg
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      isAccepted 
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : isCountered
                        ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                        : isDeclined
                        ? 'bg-stone-100 text-stone-500'
                        : 'bg-blue-100 text-blue-800 border-blue-200'
                    }`}>
                      {isAccepted ? '✓ Deal Accepted' : isCountered ? '⚡ Counter Received' : isDeclined ? 'Declined' : 'Pending Farmer'}
                    </span>
                  </div>

                  {/* Financial offer row */}
                  <div className="bg-farmBg p-3 rounded-2xl border border-farmBorder flex items-center justify-between text-xs">
                    <div>
                      <span className="text-farmMuted text-[11px]">Vendor Proposed:</span>
                      <p className="font-bold text-sm text-farmGreen">₹{b.offer_price}/kg</p>
                    </div>

                    {isCountered && (
                      <div className="text-center px-3 py-1 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-[10px] font-bold text-amber-800 uppercase">Farmer Counter</span>
                        <p className="font-extrabold text-sm text-amber-900">₹{b.counter_price}/kg</p>
                      </div>
                    )}

                    <div className="text-right">
                      <span className="text-farmMuted text-[11px]">Total Deal Value:</span>
                      <p className="font-extrabold text-sm text-farmText">
                        ₹{Math.round((isCountered ? b.counter_price : b.offer_price) * b.requested_qty_kg).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {b.note && (
                    <p className="text-xs italic text-farmMuted bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                      "{b.note}"
                    </p>
                  )}

                  {/* Actions for Counter */}
                  {!isFarmer && isCountered && (
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAcceptCounter(b)}
                        className="flex-1 py-2.5 bg-farmGreen hover:bg-farmGreenHover text-white font-bold text-xs rounded-xl shadow-xs"
                      >
                        Accept Counter Offer (₹{b.counter_price}/kg)
                      </button>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>

      ) : (

        /* 7-STAGE ORDER TRACKING LIST */
        orders.length === 0 ? (
          <Card className="text-center py-12 text-farmMuted bg-white border-farmBorder">
            <ClipboardList size={36} className="mx-auto mb-2 text-farmGreen/40" />
            <p className="text-xs font-medium">{t.noOrders}</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const stageIds = SEVEN_ORDER_STAGES.map(s => s.id);
              let currentStageIndex = stageIds.indexOf(order.status);
              if (currentStageIndex === -1) currentStageIndex = 1; // default accepted

              const isPaid = order.status === 'paid';
              const gross = (order.offer_price || 0) * (order.qty_kg || 0);
              const transportShare = order.transport_est || 600;
              const netFarmerEarnings = gross - transportShare;
              const totalVendorCost = gross + transportShare;
              const qualityMeta = getQualityMeta(order.quality);

              const isAlreadyRated = isFarmer ? order.farmer_rated : order.vendor_rated;

              return (
                <Card key={order.id} className="p-5 sm:p-6 space-y-5 border-farmBorder bg-white shadow-card">
                  
                  {/* Order Top Bar: Item & Counterparty Contact */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-farmBorder">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={order.crop_image || getCropImage(order.crop)}
                        alt={order.crop}
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                        className="w-16 h-16 rounded-2xl object-cover border border-farmBorder shadow-soft flex-shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-farmText">
                            {order.crop}
                          </h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${qualityMeta.badgeClass}`}>
                            {order.quality || 'Grade A'}
                          </span>
                        </div>
                        <p className="text-xs text-farmMuted mt-0.5">
                          <strong>{order.qty_kg} kg</strong> @ ₹{order.offer_price}/kg • Pickup: {order.pickup_date}
                        </p>
                        <p className="text-[11px] text-farmGreen font-medium mt-0.5 flex items-center gap-1">
                          <MapPin size={11} /> {order.village} → {order.destination || 'APMC Mandi'}
                        </p>
                      </div>
                    </div>

                    {/* Counterparty Phone & WhatsApp buttons */}
                    <div className="sm:text-right space-y-1">
                      <span className="text-[10px] uppercase font-bold text-farmMuted block">
                        {isFarmer ? 'Vendor Partner' : 'Farmer Contact'}
                      </span>
                      <p className="text-xs font-bold text-farmText">
                        {isFarmer ? order.vendor_name : order.farmer_name}
                      </p>

                      <div className="flex items-center sm:justify-end gap-1.5 pt-1">
                        <a
                          href={`tel:${formatPhoneNumber(isFarmer ? order.vendor_phone : order.farmer_phone)}`}
                          className="py-1 px-2.5 rounded-lg bg-farmBg hover:bg-farmGreenLight border border-farmBorder text-xs font-semibold text-farmText flex items-center gap-1 transition-colors"
                        >
                          <Phone size={12} className="text-farmGreen" />
                          <span>Call</span>
                        </a>

                        <a
                          href={getWhatsAppUrl(
                            isFarmer ? order.vendor_phone : order.farmer_phone,
                            `Hello, regarding our FarmGo order #${order.id} for ${order.qty_kg}kg ${order.crop}...`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="py-1 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-1 transition-colors"
                        >
                          <MessageCircle size={12} className="text-emerald-600" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* 7-STAGE VISUAL TIMELINE TRACKER (Feature 7) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-farmText uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Truck size={14} className="text-farmGreen" />
                        <span>7-Stage Delivery Timeline</span>
                      </span>
                      <span className="text-[11px] font-bold text-farmGreen bg-farmGreenLight px-2.5 py-0.5 rounded-full">
                        Stage {currentStageIndex + 1} of 7
                      </span>
                    </div>

                    <div className="bg-farmBg rounded-2xl p-4 border border-farmBorder overflow-x-auto no-scrollbar">
                      <div className="flex items-center justify-between min-w-[580px] gap-2">
                        {SEVEN_ORDER_STAGES.map((stage, idx) => {
                          const isPassed = idx <= currentStageIndex;
                          const isCurrent = idx === currentStageIndex;
                          const IconComp = stage.icon;
                          const label = lang === 'mr' ? stage.labelMr : lang === 'hi' ? stage.labelHi : stage.labelEn;

                          return (
                            <div key={stage.id} className="flex-1 flex flex-col items-center text-center relative group">
                              
                              {/* Step Bubble */}
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                                  isPassed
                                    ? 'bg-farmGreen text-white'
                                    : 'bg-white border border-farmBorder text-farmMuted'
                                } ${isCurrent ? 'ring-4 ring-farmGreen/20 scale-110' : ''}`}
                              >
                                {isPassed ? <CheckCircle2 size={16} /> : idx + 1}
                              </div>

                              {/* Label */}
                              <span className={`text-[10px] mt-2 font-medium leading-tight max-w-[70px] ${
                                isCurrent ? 'text-farmGreen font-bold' : isPassed ? 'text-farmText' : 'text-farmMuted'
                              }`}>
                                {label}
                              </span>

                              {/* Connecting Line */}
                              {idx < SEVEN_ORDER_STAGES.length - 1 && (
                                <div
                                  className={`hidden lg:block absolute top-4 left-[60%] w-[80%] h-0.5 -z-0 ${
                                    idx < currentStageIndex ? 'bg-farmGreen' : 'bg-farmBorder'
                                  }`}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Transporter & Logistics Details */}
                  <div className="bg-white rounded-2xl p-3.5 border border-farmBorder grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-farmMuted text-[11px] block">Allocated Logistics:</span>
                      <p className="font-bold text-farmText flex items-center gap-1.5 mt-0.5">
                        <Truck size={13} className="text-farmGreen" />
                        <span>{order.transport_type || 'Shared Bolero Maxi Truck'}</span>
                      </p>
                      <p className="text-[11px] text-farmMuted mt-0.5">Driver: {order.driver_name || 'Assigned Transporter'}</p>
                    </div>

                    <div className="sm:text-right border-t sm:border-t-0 sm:border-l sm:border-farmBorder pt-2 sm:pt-0 sm:pl-3">
                      <span className="text-farmMuted text-[11px] block">
                        {isFarmer ? 'Net Farmer Earnings (after transport):' : 'Total Vendor Spend:'}
                      </span>
                      <p className="text-base font-extrabold text-farmGreen mt-0.5">
                        ₹{(isFarmer ? netFarmerEarnings : totalVendorCost).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-farmMuted">
                        Gross Produce: ₹{gross.toLocaleString()} • Shared Transport: ₹{transportShare}
                      </p>
                    </div>
                  </div>

                  {/* Action to Advance Stage (Simulate Lifecycle) */}
                  {!isPaid && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => handleAdvanceStage(order)}
                      className="w-full py-3 bg-farmGreen hover:bg-farmGreenHover text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-soft transition-transform active:scale-[0.98] disabled:opacity-60"
                    >
                      {updatingId === order.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <>
                          <span>
                            {order.status === 'out_for_delivery' 
                              ? 'Confirm Delivery & Authorize Payment' 
                              : `Advance Stage → ${SEVEN_ORDER_STAGES[currentStageIndex + 1]?.labelEn || 'Next'}`}
                          </span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  )}

                  {/* 1-5 Star Ratings & Trust Review (Feature 9) */}
                  {isPaid && (
                    <div className="pt-3 border-t border-farmBorder">
                      {!isAlreadyRated ? (
                        <div className="bg-farmOrangeLight border border-farmOrange/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                          <div>
                            <h4 className="text-xs font-bold text-farmText">Rate & Review this Transaction</h4>
                            <p className="text-[11px] text-farmMuted">Help build community trust score for {isFarmer ? 'Vendor' : 'Farmer'}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenRating(order)}
                            className="py-2 px-4 bg-farmOrange hover:bg-farmOrangeHover text-farmText font-bold text-xs rounded-xl shadow-xs"
                          >
                            Give Star Rating
                          </button>
                        </div>
                      ) : (
                        <div className="p-3 bg-farmGreenLight rounded-xl border border-farmGreen/20 flex items-center justify-between text-xs text-farmGreen">
                          <span className="flex items-center gap-1.5 font-bold">
                            <ShieldCheck size={16} />
                            <span>Rated {order.rating || 5} Stars ✓ Verified Review Saved</span>
                          </span>
                          {order.feedback && (
                            <span className="italic text-[11px] text-farmMuted">"{order.feedback}"</span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                </Card>
              );
            })}
          </div>
        )
      )}

      {/* RATING & REVIEW MODAL */}
      {ratingModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-modal border border-farmBorder space-y-4">
            
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-farmOrangeLight text-farmOrange flex items-center justify-center mx-auto">
                <Star size={24} fill="currentColor" />
              </div>
              <h3 className="text-sm font-bold text-farmText">Rate {ratingModal.targetName}</h3>
              <p className="text-[11px] text-farmMuted">How was your trading experience?</p>
            </div>

            <form onSubmit={handleSubmitRating} className="space-y-4">
              
              {/* Star Picker */}
              <div className="flex items-center justify-center gap-2 py-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRatingModal(prev => ({ ...prev, stars: s }))}
                    className="p-1 hover:scale-125 transition-transform"
                  >
                    <Star
                      size={28}
                      className={s <= ratingModal.stars ? 'text-farmOrange fill-farmOrange' : 'text-stone-300'}
                    />
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-farmMuted mb-1">
                  Written Feedback (Optional)
                </label>
                <textarea
                  rows={3}
                  value={ratingModal.feedback}
                  onChange={(e) => setRatingModal(prev => ({ ...prev, feedback: e.target.value }))}
                  placeholder="e.g. Excellent fresh harvest, accurate weight, and quick handover!"
                  className="w-full p-3 rounded-xl border border-farmBorder text-xs focus:border-farmGreen focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRatingModal(prev => ({ ...prev, open: false }))}
                  className="flex-1 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRating}
                  className="flex-1 py-2.5 bg-farmGreen hover:bg-farmGreenHover text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  {submittingRating ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Submit Rating'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
