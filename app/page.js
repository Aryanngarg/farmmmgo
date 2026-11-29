'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import LandingPage from '../components/LandingPage';
import AuthView from '../components/AuthView';
import SellView from '../components/SellView';
import BuyView from '../components/BuyView';
import OrdersView from '../components/OrdersView';
import SharedTransportView from '../components/SharedTransportView';
import MarketPricesView from '../components/MarketPricesView';
import ProfileView from '../components/ProfileView';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({
    id: 'farmer-demo-id',
    name: 'Suresh Patil (Farmer)',
    role: 'farmer',
    village: 'Dindori, Nashik',
    phone: '+91 98231 45678',
    whatsapp: '+91 98231 45678',
    lat: 20.1,
    lng: 73.8,
    rating_avg: 4.8,
    rating_count: 14,
    lang: 'en'
  });
  
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' | 'market' | 'transport' | 'mandi' | 'orders' | 'profile' | 'auth'
  const [lang, setLang] = useState('en'); // 'en' | 'hi' | 'mr'

  // Toast state
  const [toast, setToast] = useState({ message: '', type: 'error' });

  const showToast = useCallback((message, type = 'error') => {
    setToast({ message, type });
  }, []);

  const closeToast = useCallback(() => {
    setToast({ message: '', type: 'error' });
  }, []);

  // Fetch or Auto-create Profile
  const fetchProfile = useCallback(async (currentUser) => {
    if (!currentUser?.id) return null;
    const userId = currentUser.id;

    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (data) {
        setProfile(data);
        if (data.lang) setLang(data.lang);
        return data;
      }

      const metadata = currentUser.user_metadata || {};
      const fallbackProfile = {
        id: userId,
        name: metadata.name || currentUser.email?.split('@')[0] || 'Suresh Patil',
        role: metadata.role || 'farmer',
        village: metadata.village || 'Dindori, Nashik',
        phone: metadata.phone || '+91 98231 45678',
        whatsapp: metadata.whatsapp || '+91 98231 45678',
        lat: metadata.lat || 20.1,
        lng: metadata.lng || 73.8,
        lang: metadata.lang || 'en',
        rating_avg: 4.8,
        rating_count: 14,
      };

      setProfile(fallbackProfile);
      return fallbackProfile;
    } catch {
      return null;
    }
  }, []);

  // Auth state listener
  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (!mounted) return;

        if (currentSession?.user) {
          setSession(currentSession);
          setUser(currentSession.user);
          await fetchProfile(currentSession.user);
        }
      } catch {
        // use fallback session
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mounted) return;
        setSession(newSession);
        setUser(newSession?.user || null);

        if (newSession?.user) {
          await fetchProfile(newSession.user);
        }
        setAuthLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [fetchProfile]);

  // Set Language: 'en' | 'hi' | 'mr'
  const handleSetLang = async (targetLang) => {
    setLang(targetLang);
    if (user?.id) {
      try {
        await supabase
          .from('profiles')
          .update({ lang: targetLang })
          .eq('id', user.id);
      } catch {
        // ignore
      }
    }
    setProfile(prev => prev ? { ...prev, lang: targetLang } : prev);
  };

  // 1-Click Role Switcher (Farmer ⇄ Vendor)
  const handleSwitchRole = async () => {
    const currentRole = profile?.role || 'farmer';
    const nextRole = currentRole === 'farmer' ? 'vendor' : 'farmer';

    const updatedProfile = {
      ...profile,
      role: nextRole,
      name: nextRole === 'farmer' ? 'Suresh Patil (Farmer)' : 'Metro Fresh Mart (Vendor)',
      village: nextRole === 'farmer' ? 'Dindori, Nashik' : 'Nashik Wholesale APMC',
      phone: nextRole === 'farmer' ? '+91 98231 45678' : '+91 98500 99887'
    };

    setProfile(updatedProfile);
    setActiveTab('market');

    showToast(
      lang === 'mr'
        ? `भूमिका बदलली: ${nextRole === 'farmer' ? 'शेतकरी' : 'व्यापारी'}`
        : lang === 'hi'
        ? `भूमिका बदली: ${nextRole === 'farmer' ? 'किसान' : 'व्यापारी'}`
        : `Switched mode to ${nextRole === 'farmer' ? 'Farmer' : 'Vendor'}`,
      'success'
    );
  };

  // CTA triggers from Landing Page
  const handleSelectRoleFromLanding = (selectedRole) => {
    const updatedProfile = {
      ...profile,
      role: selectedRole,
      name: selectedRole === 'farmer' ? 'Suresh Patil (Farmer)' : 'Metro Fresh Mart (Vendor)',
      village: selectedRole === 'farmer' ? 'Dindori, Nashik' : 'Nashik Wholesale APMC',
      phone: selectedRole === 'farmer' ? '+91 98231 45678' : '+91 98500 99887'
    };
    setProfile(updatedProfile);
    setActiveTab('market');
    showToast(
      selectedRole === 'farmer'
        ? 'Welcome to Farmer Dashboard!'
        : 'Welcome to Vendor Marketplace!',
      'success'
    );
  };

  const handleAuthSuccess = async () => {
    const { data: { session: refreshedSession } } = await supabase.auth.getSession();
    if (refreshedSession?.user) {
      setSession(refreshedSession);
      setUser(refreshedSession.user);
      await fetchProfile(refreshedSession.user);
    }
    setActiveTab('market');
  };

  const handleSignOut = () => {
    setSession(null);
    setUser(null);
    setActiveTab('landing');
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (toast.message) {
      const timer = setTimeout(() => {
        closeToast();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast.message, closeToast]);

  if (authLoading) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center min-h-screen bg-farmBg font-poppins">
        <Loader2 size={32} className="animate-spin text-farmGreen mb-3" />
        <p className="text-xs text-farmMuted font-medium tracking-tight">Starting FarmGo Agricultural Marketplace...</p>
      </main>
    );
  }

  // If user requested Auth page explicitly
  if (activeTab === 'auth') {
    return (
      <main className="flex-1 flex flex-col min-h-screen bg-farmBg font-poppins">
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
        <Header
          profile={profile}
          lang={lang}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onToggleLang={handleSetLang}
          onSwitchRole={handleSwitchRole}
        />
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <AuthView
            onAuthSuccess={handleAuthSuccess}
            showToast={showToast}
            lang={lang}
            onToggleLang={handleSetLang}
          />
        </div>
      </main>
    );
  }

  const role = profile?.role || 'farmer';

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-farmBg font-poppins text-farmText">
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />

      <Header
        profile={profile}
        lang={lang}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleLang={handleSetLang}
        onSwitchRole={handleSwitchRole}
      />

      <div className="flex-1">
        {/* 1. Landing Page */}
        {activeTab === 'landing' && (
          <LandingPage
            lang={lang}
            onSelectRole={handleSelectRoleFromLanding}
            onExploreMarket={() => {
              setProfile(prev => ({ ...prev, role: 'vendor' }));
              setActiveTab('market');
            }}
            onOpenTransport={() => setActiveTab('transport')}
          />
        )}

        {/* 2. Farmer Dashboard (SellView) or Vendor Marketplace (BuyView) */}
        {activeTab === 'market' && (
          <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto w-full">
            {role === 'farmer' ? (
              <SellView
                user={user}
                profile={profile}
                lang={lang}
                showToast={showToast}
                onNavigateTab={setActiveTab}
              />
            ) : (
              <BuyView
                user={user}
                profile={profile}
                lang={lang}
                showToast={showToast}
                onOrderAccepted={() => setActiveTab('orders')}
              />
            )}
          </div>
        )}

        {/* 3. Dedicated Shared Transport Module (Feature 6) */}
        {activeTab === 'transport' && (
          <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto w-full">
            <SharedTransportView
              user={user}
              profile={profile}
              lang={lang}
              showToast={showToast}
            />
          </div>
        )}

        {/* 4. Dedicated Market Prices / APMC Benchmarks Module */}
        {activeTab === 'mandi' && (
          <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto w-full">
            <MarketPricesView
              lang={lang}
              onSelectListCrop={(cropName) => {
                setProfile(prev => ({ ...prev, role: 'farmer' }));
                setActiveTab('market');
              }}
            />
          </div>
        )}

        {/* 5. Orders & 7-Stage Order Tracking */}
        {activeTab === 'orders' && (
          <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto w-full">
            <OrdersView
              user={user}
              profile={profile}
              lang={lang}
              showToast={showToast}
              onRefreshProfile={() => fetchProfile(user)}
            />
          </div>
        )}

        {/* 6. Profile & Settings */}
        {activeTab === 'profile' && (
          <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl mx-auto w-full">
            <ProfileView
              user={user}
              profile={profile}
              lang={lang}
              onToggleLang={handleSetLang}
              onSignOut={handleSignOut}
              showToast={showToast}
            />
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        role={role}
        lang={lang}
      />
    </main>
  );
}
