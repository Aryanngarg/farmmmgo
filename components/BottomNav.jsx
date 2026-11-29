'use client';

import { Sprout, ShoppingBag, ClipboardList, Truck, TrendingUp, Home } from 'lucide-react';
import { translations } from '../lib/i18n';

export default function BottomNav({ activeTab, onTabChange, role = 'farmer', lang = 'en' }) {
  const isFarmer = role === 'farmer';
  const t = translations[lang] || translations.en;

  const tabs = [
    {
      id: 'landing',
      label: t.home,
      icon: Home,
    },
    {
      id: 'market',
      label: isFarmer
        ? lang === 'mr' ? 'शेतकरी' : lang === 'hi' ? 'बेचें' : 'Sell'
        : lang === 'mr' ? 'खरेदी' : lang === 'hi' ? 'खरीदें' : 'Buy',
      icon: isFarmer ? Sprout : ShoppingBag,
    },
    {
      id: 'transport',
      label: lang === 'mr' ? 'वाहतूक' : lang === 'hi' ? 'परिवहन' : 'Transport',
      icon: Truck,
    },
    {
      id: 'mandi',
      label: lang === 'mr' ? 'बाजारभाव' : lang === 'hi' ? 'मंडी भाव' : 'Mandi',
      icon: TrendingUp,
    },
    {
      id: 'orders',
      label: lang === 'mr' ? 'ऑर्डर्स' : lang === 'hi' ? 'ऑर्डर' : 'Orders',
      icon: ClipboardList,
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none font-poppins">
      <div className="w-full bg-white/95 backdrop-blur-md border-t border-farmBorder px-2 py-1.5 flex justify-around items-center shadow-float pointer-events-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all rounded-xl ${
                isActive
                  ? 'text-farmGreen font-bold bg-farmGreenLight'
                  : 'text-farmMuted hover:text-farmText'
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />
              <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
