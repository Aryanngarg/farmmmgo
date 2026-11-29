'use client';

import Logo from './Logo';
import { 
  Globe, 
  MapPin, 
  Sprout, 
  ShoppingBag, 
  ArrowLeftRight, 
  Truck, 
  TrendingUp, 
  ClipboardList, 
  Home, 
  User 
} from 'lucide-react';
import { translations } from '../lib/i18n';

export default function Header({ 
  profile, 
  lang = 'en', 
  activeTab = 'landing',
  onSelectTab, 
  onToggleLang, 
  onSwitchRole 
}) {
  const t = translations[lang] || translations.en;
  const isFarmer = profile?.role === 'farmer';

  // Desktop navigation items
  const navItems = [
    { id: 'landing', label: t.home, icon: Home },
    { id: 'market', label: isFarmer ? t.farmerDashboard : t.marketplace, icon: isFarmer ? Sprout : ShoppingBag },
    { id: 'transport', label: t.sharedTransport, icon: Truck },
    { id: 'mandi', label: t.marketPrices, icon: TrendingUp },
    { id: 'orders', label: t.orders, icon: ClipboardList },
  ];

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/95 border-b border-farmBorder shadow-soft font-poppins w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between w-full">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-4 lg:gap-8">
          <button 
            type="button"
            onClick={() => onSelectTab && onSelectTab('landing')}
            className="text-left flex items-center gap-2 group focus:outline-none"
          >
            <Logo size={32} />
            <div className="hidden xl:block">
              <span className="text-[10px] text-farmMuted font-medium block leading-tight">
                {t.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab && onSelectTab(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-150 ${
                    isActive
                      ? 'bg-farmGreen text-white shadow-soft scale-[1.02]'
                      : 'text-farmMuted hover:text-farmText hover:bg-farmBg/80'
                  }`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Instant Role Switcher Badge */}
          {onSwitchRole && (
            <button
              onClick={onSwitchRole}
              type="button"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border border-farmGreen/30 bg-farmGreenLight text-farmGreen hover:bg-farmGreen hover:text-white transition-all shadow-xs"
              title="Click to switch role / भूमिका बदला"
            >
              {isFarmer ? (
                <>
                  <Sprout size={13} className="text-farmGreen" />
                  <span>{lang === 'mr' ? 'शेतकरी' : lang === 'hi' ? 'किसान' : 'Farmer'}</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={13} className="text-farmOrange" />
                  <span>{lang === 'mr' ? 'व्यापारी' : lang === 'hi' ? 'व्यापारी' : 'Vendor'}</span>
                </>
              )}
              <ArrowLeftRight size={11} className="opacity-70 ml-0.5" />
            </button>
          )}

          {/* Village / APMC location */}
          {profile?.village && (
            <div className="hidden lg:flex items-center gap-1 text-[11px] text-farmMuted bg-farmBg px-2.5 py-1 rounded-full font-medium border border-farmBorder">
              <MapPin size={11} className="text-farmGreen" />
              <span className="truncate max-w-[120px]">{profile.village}</span>
            </div>
          )}

          {/* 3-Way Language Selector: EN | हिन्दी | मराठी */}
          {onToggleLang && (
            <div className="flex items-center bg-farmBg rounded-full p-0.5 border border-farmBorder text-xs font-bold">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2.5 py-0.5 rounded-full transition-all text-[11px] ${
                  lang === 'en' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('hi')}
                className={`px-2.5 py-0.5 rounded-full transition-all text-[11px] ${
                  lang === 'hi' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('mr')}
                className={`px-2.5 py-0.5 rounded-full transition-all text-[11px] ${
                  lang === 'mr' ? 'bg-farmGreen text-white shadow-xs' : 'text-farmMuted hover:text-farmText'
                }`}
              >
                मराठी
              </button>
            </div>
          )}

          {/* Profile Avatar Button */}
          {onSelectTab && (
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className={`p-1.5 rounded-full border border-farmBorder hover:bg-farmBg transition-colors ${
                activeTab === 'profile' ? 'ring-2 ring-farmGreen text-farmGreen bg-farmGreenLight' : 'text-farmMuted'
              }`}
              title="Profile & Settings"
            >
              <User size={16} />
            </button>
          )}

        </div>
      </div>
    </header>
  );
}
