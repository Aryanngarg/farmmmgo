// FarmGo Local Sync & Demo Store
// Provides reliable fallback and offline-first state for Listings, Bargains, Orders and Contacts.
import { CROP_IMAGES } from './crops';

const INITIAL_LISTINGS = [
  {
    id: 'l1',
    farmer_id: 'farmer-demo-id',
    crop: 'Tomato',
    qty_kg: 500,
    stock_kg: 500,
    ask_price: 24,
    village: 'Dindori, Nashik',
    pickup_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    mandi_price: 22,
    mandi_source: 'Agmarknet',
    status: 'open',
    quality: 'Grade A',
    quality_notes: 'Ripe red, uniform 55mm+ size, pesticide-free',
    is_organic: true,
    image_url: CROP_IMAGES.Tomato,
    farmer_name: 'Suresh Patil',
    farmer_phone: '+91 98231 45678',
    farmer_rating: 4.8,
    farmer_rating_count: 14,
    lat: 20.1,
    lng: 73.8,
  },
  {
    id: 'l2',
    farmer_id: 'farmer-demo-id-2',
    crop: 'Onion',
    qty_kg: 800,
    stock_kg: 800,
    ask_price: 28,
    village: 'Lasalgaon, Nashik',
    pickup_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    mandi_price: 27,
    mandi_source: 'Agmarknet',
    status: 'open',
    quality: 'Grade A',
    quality_notes: 'Cured red onions, dry outer skin, export quality',
    is_organic: false,
    image_url: CROP_IMAGES.Onion,
    farmer_name: 'Ganesh More',
    farmer_phone: '+91 94222 78901',
    farmer_rating: 4.9,
    farmer_rating_count: 22,
    lat: 20.15,
    lng: 74.2,
  },
  {
    id: 'l3',
    farmer_id: 'farmer-demo-id-3',
    crop: 'Potato',
    qty_kg: 600,
    stock_kg: 450,
    ask_price: 20,
    village: 'Niphad, Nashik',
    pickup_date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    mandi_price: 19,
    mandi_source: 'Agmarknet',
    status: 'open',
    quality: 'Grade B',
    quality_notes: 'Good mandi quality, ideal for chips & regular cooking',
    is_organic: false,
    image_url: CROP_IMAGES.Potato,
    farmer_name: 'Pravin Pawar',
    farmer_phone: '+91 98900 11223',
    farmer_rating: 4.7,
    farmer_rating_count: 9,
    lat: 20.08,
    lng: 74.1,
  },
  {
    id: 'l4',
    farmer_id: 'farmer-demo-id',
    crop: 'Banana',
    qty_kg: 350,
    stock_kg: 350,
    ask_price: 32,
    village: 'Jalgaon',
    pickup_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    mandi_price: 30,
    mandi_source: 'Agmarknet',
    status: 'open',
    quality: 'Grade A',
    quality_notes: 'Grand Naine robusta, premium bunch, farm fresh',
    is_organic: true,
    image_url: CROP_IMAGES.Banana,
    farmer_name: 'Suresh Patil',
    farmer_phone: '+91 98231 45678',
    farmer_rating: 4.8,
    farmer_rating_count: 14,
    lat: 21.0,
    lng: 75.56,
  },
];

const INITIAL_BARGAINS = [
  {
    id: 'b-sample-1',
    listing_id: 'l1',
    farmer_id: 'farmer-demo-id',
    vendor_id: 'vendor-demo-id',
    vendor_name: 'Metro Veg Mart (Vendor)',
    vendor_phone: '+91 98500 99887',
    crop: 'Tomato',
    quality: 'Grade A',
    requested_qty_kg: 200,
    ask_price: 24,
    offer_price: 21,
    counter_price: null,
    total_offer: 4200,
    note: 'Bulk purchase for 3 retail branches. Ready to pay immediately.',
    status: 'pending', // 'pending' | 'accepted' | 'countered' | 'declined'
    created_at: new Date().toISOString(),
  },
];

const IS_BROWSER = typeof window !== 'undefined';

export function getLocalListings() {
  if (!IS_BROWSER) return INITIAL_LISTINGS;
  try {
    const raw = localStorage.getItem('farmgo_listings');
    if (!raw) {
      localStorage.setItem('farmgo_listings', JSON.stringify(INITIAL_LISTINGS));
      return INITIAL_LISTINGS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_LISTINGS;
  }
}

export function saveLocalListings(listings) {
  if (!IS_BROWSER) return;
  try {
    localStorage.setItem('farmgo_listings', JSON.stringify(listings));
  } catch (err) {
    console.warn('Could not save listings to localStorage', err);
  }
}

export function addLocalListing(listing) {
  const current = getLocalListings();
  const updated = [listing, ...current];
  saveLocalListings(updated);
  return updated;
}

export function updateLocalListingStock(listingId, newStock) {
  const current = getLocalListings();
  const updated = current.map((l) => {
    if (l.id === listingId) {
      const stock_kg = Math.max(0, newStock);
      return {
        ...l,
        stock_kg,
        status: stock_kg <= 0 ? 'sold' : 'open',
      };
    }
    return l;
  });
  saveLocalListings(updated);
  return updated;
}

// Bargains Store
export function getLocalBargains() {
  if (!IS_BROWSER) return INITIAL_BARGAINS;
  try {
    const raw = localStorage.getItem('farmgo_bargains');
    if (!raw) {
      localStorage.setItem('farmgo_bargains', JSON.stringify(INITIAL_BARGAINS));
      return INITIAL_BARGAINS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_BARGAINS;
  }
}

export function saveLocalBargains(bargains) {
  if (!IS_BROWSER) return;
  try {
    localStorage.setItem('farmgo_bargains', JSON.stringify(bargains));
  } catch (err) {
    console.warn('Could not save bargains to localStorage', err);
  }
}

export function addLocalBargain(bargain) {
  const current = getLocalBargains();
  const updated = [bargain, ...current];
  saveLocalBargains(updated);
  return updated;
}

export function updateLocalBargainStatus(bargainId, status, counterPrice = null) {
  const current = getLocalBargains();
  const updated = current.map((b) => {
    if (b.id === bargainId) {
      return {
        ...b,
        status,
        counter_price: counterPrice != null ? counterPrice : b.counter_price,
        updated_at: new Date().toISOString(),
      };
    }
    return b;
  });
  saveLocalBargains(updated);
  return updated;
}
