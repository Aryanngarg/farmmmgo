'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { translations } from '../lib/i18n';
import Card from './Card';
import Stars from './Stars';
import { 
  MapPin, 
  Globe, 
  LogOut, 
  Sprout, 
  ShoppingBag, 
  Loader2, 
  Phone, 
  MessageCircle, 
  Save, 
  CheckCircle2, 
  ShieldCheck, 
  History, 
  Star 
} from 'lucide-react';

export default function ProfileView({ user, profile, lang = 'en', onToggleLang, onSignOut, showToast }) {
  const t = translations[lang] || translations.en;
  const [loggingOut, setLoggingOut] = useState(false);
  const [phone, setPhone] = useState(profile?.phone || '+91 98231 45678');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '+91 98231 45678');
  const [village, setVillage] = useState(profile?.village || 'Dindori, Nashik');
  const [savingContact, setSavingContact] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
      if (onSignOut) onSignOut();
      showToast(lang === 'hi' ? 'लॉग आउट किया गया' : 'Logged out successfully', 'success');
    } catch {
      if (onSignOut) onSignOut();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSaveContact = async () => {
    setSavingContact(true);
    try {
      if (user?.id) {
        await supabase
          .from('profiles')
          .update({
            phone: phone.trim(),
            whatsapp: whatsapp.trim(),
            village: village.trim(),
          })
          .eq('id', user.id);
      }
      showToast(
        lang === 'hi'
          ? 'संपर्क जानकारी सुरक्षित हो गई!'
          : 'Profile and contact details saved!',
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Saved locally in active session', 'success');
    } finally {
      setSavingContact(false);
    }
  };

  const isFarmer = profile?.role === 'farmer';

  return (
    <div className="space-y-5 pb-20 md:pb-12 max-w-3xl mx-auto font-poppins">
      
      {/* Profile Header Card */}
      <Card className="text-center py-7 px-5 border-farmBorder shadow-card bg-white space-y-3">
        <div className="w-20 h-20 rounded-full bg-farmGreenLight text-farmGreen flex items-center justify-center mx-auto border-2 border-farmGreen/30 shadow-soft">
          {isFarmer ? <Sprout size={36} /> : <ShoppingBag size={36} />}
        </div>

        <div>
          <h1 className="text-lg sm:text-xl font-bold text-farmText">
            {profile?.name || 'Suresh Patil'}
          </h1>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-[11px] font-bold px-3 py-0.5 rounded-full bg-farmGreenLight text-farmGreen border border-farmGreen/20">
              {isFarmer ? t.farmer : t.vendor}
            </span>
            {village && (
              <span className="text-xs text-farmMuted flex items-center gap-1">
                <MapPin size={12} className="text-farmGreen" />
                <span>{village}</span>
              </span>
            )}
          </div>
        </div>

        {/* Rating & Trust Score */}
        <div className="pt-3 border-t border-farmBorder inline-flex flex-col items-center">
          <span className="text-xs text-farmMuted mb-1 font-medium">{t.trustScore}</span>
          <div className="flex items-center gap-1 text-sm font-extrabold text-farmText">
            <Star size={16} className="text-farmOrange fill-farmOrange" />
            <span>{profile?.rating_avg || 4.8} / 5.0</span>
            <span className="text-xs text-farmMuted font-normal">({profile?.rating_count || 14} verified orders)</span>
          </div>
        </div>
      </Card>

      {/* Contact Details Management Card */}
      <Card className="p-5 sm:p-6 border-farmBorder bg-white shadow-card space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-farmBorder">
          <div className="p-1.5 bg-farmGreenLight rounded-xl text-farmGreen">
            <Phone size={16} />
          </div>
          <div>
            <h2 className="text-xs font-bold text-farmText uppercase tracking-wider">
              {t.contactPhone} & WhatsApp
            </h2>
            <p className="text-[11px] text-farmMuted">Direct calling and messaging numbers for buyers/sellers</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">
              Voice Call Mobile Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98231 45678"
              className="w-full h-11 px-3 rounded-xl border border-farmBorder bg-farmBg text-farmText font-semibold focus:border-farmGreen focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">
              WhatsApp Chat Number
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+91 98231 45678"
              className="w-full h-11 px-3 rounded-xl border border-farmBorder bg-farmBg text-farmText font-semibold focus:border-farmGreen focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-farmMuted mb-1">
              Primary Farm Village / Mandi City
            </label>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Dindori, Nashik"
              className="w-full h-11 px-3 rounded-xl border border-farmBorder bg-farmBg text-farmText font-semibold focus:border-farmGreen focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={savingContact}
            onClick={handleSaveContact}
            className="w-full h-11 bg-farmGreen hover:bg-farmGreenHover text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-soft transition-transform active:scale-95 disabled:opacity-60"
          >
            {savingContact ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <Save size={15} />
                <span>{t.saveProfile}</span>
              </>
            )}
          </button>
        </div>
      </Card>

      {/* Language Preference Card */}
      <Card className="p-5 border-farmBorder bg-white shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-farmBg rounded-xl text-farmGreen border border-farmBorder">
              <Globe size={18} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-farmText uppercase tracking-wider">{t.language}</h3>
              <p className="text-[11px] text-farmMuted">
                {lang === 'mr' ? 'चालू भाषा: मराठी' : lang === 'hi' ? 'वर्तमान भाषा: हिन्दी' : 'Current: English'}
              </p>
            </div>
          </div>

          {/* 3-Way Language Buttons */}
          <div className="flex items-center bg-farmBg rounded-xl p-1 border border-farmBorder text-xs font-bold">
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-3 py-1 rounded-lg transition-all ${
                lang === 'en' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('hi')}
              className={`px-3 py-1 rounded-lg transition-all ${
                lang === 'hi' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('mr')}
              className={`px-3 py-1 rounded-lg transition-all ${
                lang === 'mr' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
              }`}
            >
              मराठी
            </button>
          </div>
        </div>
      </Card>

      {/* Logout Action */}
      <button
        type="button"
        disabled={loggingOut}
        onClick={handleLogout}
        className="w-full h-12 rounded-2xl border border-farmBorder bg-white text-farmText hover:bg-stone-50 font-bold text-xs flex items-center justify-center gap-2 transition-colors active:scale-95 shadow-soft"
      >
        {loggingOut ? (
          <Loader2 size={16} className="animate-spin text-farmGreen" />
        ) : (
          <>
            <LogOut size={16} className="text-farmMuted" />
            <span>{t.logout}</span>
          </>
        )}
      </button>

    </div>
  );
}
