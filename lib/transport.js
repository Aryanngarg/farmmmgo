// FarmGo Shared Transportation Module Data & Logic
// Real regional freight calculation benchmarks for Western India (Nashik/Pune/Mumbai/Ahmednagar APMCs)

export const SHARED_TRANSPORT_POOLS = [
  {
    id: "pool-nsk-01",
    routeName: "Dindori Cluster → Nashik APMC Market",
    pickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    destination: "Nashik APMC Mandi, Panchavati",
    vehicleType: "Mahindra Bolero Maxi Truck",
    vehicleReg: "MH-15-EG-4482",
    driverName: "Dnyaneshwar Shinde",
    driverPhone: "+91 94222 33110",
    maxCapacityKg: 1500, // 1.5 tons
    bookedKg: 950,
    totalTripDistanceKm: 38,
    totalTripCost: 1800, // Total vehicle freight for trip
    departureTime: "04:30 AM",
    status: "Filling Fast (63% Booked)",
    statusColor: "emerald",
    waypoints: [
      { village: "Janori (Farm #1)", farmerName: "Kailash Borse", crop: "Tomato (400 kg)", time: "04:30 AM" },
      { village: "Mohadi (Farm #2)", farmerName: "Suresh Patil (You)", crop: "Tomato (350 kg)", time: "05:00 AM" },
      { village: "Pimpalgaon Phata (Farm #3)", farmerName: "Anand Jadhav", crop: "Chilli (200 kg)", time: "05:25 AM" },
      { village: "Nashik APMC Mandi", farmerName: "Drop Point", crop: "Unloading bay 4", time: "06:15 AM" }
    ],
    participatingFarmers: [
      { id: "f1", name: "Kailash Borse", village: "Janori", weightKg: 400, individualCost: 1600, sharedShare: 600, savings: 1000 },
      { id: "f2", name: "Suresh Patil (You)", village: "Mohadi", weightKg: 350, individualCost: 1600, sharedShare: 600, savings: 1000 },
      { id: "f3", name: "Anand Jadhav", village: "Pimpalgaon Phata", weightKg: 200, individualCost: 1400, sharedShare: 600, savings: 800 }
    ]
  },
  {
    id: "pool-mum-02",
    routeName: "Lasalgaon & Niphad → Vashi APMC Navi Mumbai",
    pickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow night
    destination: "Vashi Onion & Potato Market, Navi Mumbai",
    vehicleType: "Eicher Pro 2049 (4-Ton Truck)",
    vehicleReg: "MH-15-AK-9081",
    driverName: "Raju Gaikwad",
    driverPhone: "+91 98220 88712",
    maxCapacityKg: 4000,
    bookedKg: 2800,
    totalTripDistanceKm: 198,
    totalTripCost: 7200,
    departureTime: "08:00 PM",
    status: "70% Booked (3 Slots Taken)",
    statusColor: "emerald",
    waypoints: [
      { village: "Lasalgaon Mandi Yard", farmerName: "Ganesh More", crop: "Onion (1,400 kg)", time: "08:00 PM" },
      { village: "Niphad Bypass", farmerName: "Pravin Pawar", crop: "Potato (800 kg)", time: "08:45 PM" },
      { village: "Sinnar Phata", farmerName: "Subhash Kapse", crop: "Garlic (600 kg)", time: "09:30 PM" },
      { village: "Vashi APMC, Mumbai", farmerName: "Terminal Hub", crop: "Morning Opening 04:00 AM", time: "03:30 AM" }
    ],
    participatingFarmers: [
      { id: "f10", name: "Ganesh More", village: "Lasalgaon", weightKg: 1400, individualCost: 6500, sharedShare: 2400, savings: 4100 },
      { id: "f11", name: "Pravin Pawar", village: "Niphad", weightKg: 800, individualCost: 6200, sharedShare: 2400, savings: 3800 },
      { id: "f12", name: "Subhash Kapse", village: "Sinnar", weightKg: 600, individualCost: 5800, sharedShare: 2400, savings: 3400 }
    ]
  },
  {
    id: "pool-pune-03",
    routeName: "Ozar & Sangamner → Pune Gultekdi Market Yard",
    pickupDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
    destination: "Gultekdi Market Yard, Pune",
    vehicleType: "Tata 407 LPT High-Deck",
    vehicleReg: "MH-12-RP-1922",
    driverName: "Pandurang Kale",
    driverPhone: "+91 97631 22904",
    maxCapacityKg: 2500,
    bookedKg: 1300,
    totalTripDistanceKm: 165,
    totalTripCost: 5400,
    departureTime: "07:30 PM",
    status: "52% Booked (1 Slot Open)",
    statusColor: "amber",
    waypoints: [
      { village: "Ozar Rural", farmerName: "Vijay Shirole", crop: "Banana (800 kg)", time: "07:30 PM" },
      { village: "Sangamner Highway", farmerName: "Bhausaheb Thorat", crop: "Tomato (500 kg)", time: "08:45 PM" },
      { village: "Gultekdi, Pune", farmerName: "Wholesale Veg Gate", crop: "Next Day 04:30 AM", time: "04:00 AM" }
    ],
    participatingFarmers: [
      { id: "f21", name: "Vijay Shirole", village: "Ozar", weightKg: 800, individualCost: 4800, sharedShare: 1800, savings: 3000 },
      { id: "f22", name: "Bhausaheb Thorat", village: "Sangamner", weightKg: 500, individualCost: 4500, sharedShare: 1800, savings: 2700 }
    ]
  }
];

export function getSharedPools() {
  if (typeof window === 'undefined') return SHARED_TRANSPORT_POOLS;
  try {
    const raw = localStorage.getItem('farmgo_shared_pools');
    if (!raw) {
      localStorage.setItem('farmgo_shared_pools', JSON.stringify(SHARED_TRANSPORT_POOLS));
      return SHARED_TRANSPORT_POOLS;
    }
    return JSON.parse(raw);
  } catch {
    return SHARED_TRANSPORT_POOLS;
  }
}

export function joinSharedPool(poolId, farmerName, village, crop, weightKg) {
  const pools = getSharedPools();
  const updated = pools.map(p => {
    if (p.id === poolId) {
      const addedWeight = parseFloat(weightKg) || 200;
      const newBookedKg = Math.min(p.maxCapacityKg, p.bookedKg + addedWeight);
      const newFarmer = {
        id: "f-" + Date.now(),
        name: farmerName || "You (Farmer)",
        village: village || "Local Farm",
        weightKg: addedWeight,
        individualCost: Math.round(p.totalTripCost * 0.85),
        sharedShare: Math.round(p.totalTripCost / (p.participatingFarmers.length + 1)),
        savings: Math.round(p.totalTripCost * 0.85 - (p.totalTripCost / (p.participatingFarmers.length + 1)))
      };
      const updatedFarmers = [...p.participatingFarmers, newFarmer];
      // Recalculate share for all farmers in pool
      const newShare = Math.round(p.totalTripCost / updatedFarmers.length);
      const finalFarmers = updatedFarmers.map(f => ({
        ...f,
        sharedShare: newShare,
        savings: Math.max(200, f.individualCost - newShare)
      }));

      return {
        ...p,
        bookedKg: newBookedKg,
        participatingFarmers: finalFarmers,
        status: newBookedKg >= p.maxCapacityKg ? "Full Capacity" : `${Math.round((newBookedKg/p.maxCapacityKg)*100)}% Booked`
      };
    }
    return p;
  });

  if (typeof window !== 'undefined') {
    localStorage.setItem('farmgo_shared_pools', JSON.stringify(updated));
  }
  return updated;
}
