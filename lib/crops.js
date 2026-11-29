// Crop Images and Agriculture Produce Metadata
export const CROP_IMAGES = {
  Tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80',
  Onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&auto=format&fit=crop&q=80',
  Potato: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80',
  Wheat: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80',
  Rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
  Banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80',
  Garlic: 'https://images.unsplash.com/photo-1615477032132-0545a1912440?w=600&auto=format&fit=crop&q=80',
  Chilli: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&auto=format&fit=crop&q=80',
  Carrot: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&auto=format&fit=crop&q=80',
  Cauliflower: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=600&auto=format&fit=crop&q=80',
  Other: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=80',
};

// Fallback image SVG in case of offline/network issues
export const FALLBACK_IMAGE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%232E7D32' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M7 20h10'/><path d='M10 20c5.5-2.5.8-6.4 3-10'/><path d='M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z'/><path d='M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z'/></svg>";

export function getCropImage(cropName, customUrl = null) {
  if (customUrl && typeof customUrl === 'string' && customUrl.startsWith('http')) {
    return customUrl;
  }
  return CROP_IMAGES[cropName] || CROP_IMAGES.Other;
}

// Quality Tiers
export const QUALITY_TIERS = [
  {
    id: 'Grade A',
    labelEn: 'Grade A (Premium)',
    labelHi: 'ग्रेड A (उत्तम)',
    subEn: 'Uniform size, export quality, flawless',
    subHi: 'समान आकार, निर्यात गुणवत्ता, ताज़ा',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dotClass: 'bg-emerald-500',
    stars: 3,
  },
  {
    id: 'Grade B',
    labelEn: 'Grade B (Standard)',
    labelHi: 'ग्रेड B (सामान्य)',
    subEn: 'Good mandi quality, slight size variance',
    subHi: 'मंडी की अच्छी गुणवत्ता, उत्तम स्वाद',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    dotClass: 'bg-blue-500',
    stars: 2,
  },
  {
    id: 'Grade C',
    labelEn: 'Grade C (Processing)',
    labelHi: 'ग्रेड C (औसत)',
    subEn: 'Mixed sizes, best for processing/juicing',
    subHi: 'मिश्रित आकार, प्रसंस्करण के लिए उपयुक्त',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    dotClass: 'bg-amber-500',
    stars: 1,
  },
];

export function getQualityMeta(qualityId) {
  return (
    QUALITY_TIERS.find((q) => q.id === qualityId) || {
      id: qualityId || 'Grade A',
      labelEn: qualityId || 'Grade A (Premium)',
      labelHi: qualityId || 'ग्रेड A (उत्तम)',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      dotClass: 'bg-emerald-500',
      stars: 3,
    }
  );
}

// Clean phone for tel: and whatsapp:
export function formatPhoneNumber(phone) {
  if (!phone) return '+91 98765 43210';
  return phone;
}

export function getWhatsAppUrl(phone, message = '') {
  const digits = (phone || '9876543210').replace(/\D/g, '');
  const cleanDigits = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}
