import { NextResponse } from 'next/server';

const FALLBACK_PRICES = {
  Tomato: 24,
  Onion: 28,
  Potato: 22,
  Wheat: 27,
  Rice: 38,
  Banana: 32,
  Other: 25,
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const crop = searchParams.get('crop') || 'Tomato';
  const apiKey = process.env.DATA_GOV_API_KEY;

  if (apiKey) {
    try {
      const apiUrl = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
      apiUrl.searchParams.set('api-key', apiKey);
      apiUrl.searchParams.set('format', 'json');
      apiUrl.searchParams.set('limit', '10');
      apiUrl.searchParams.set('filters[commodity]', crop);
      apiUrl.searchParams.set('filters[state]', 'Maharashtra');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(apiUrl.toString(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const records = data.records || [];
        const validPrices = records
          .map((r) => parseFloat(r.modal_price))
          .filter((p) => !isNaN(p) && p > 0);

        if (validPrices.length > 0) {
          const avgPerQuintal = validPrices.reduce((a, b) => a + b, 0) / validPrices.length;
          const pricePerKg = Math.round((avgPerQuintal / 100) * 10) / 10;
          const arrivalDate = records[0]?.arrival_date || new Date().toISOString().split('T')[0];

          return NextResponse.json({
            price: pricePerKg,
            date: arrivalDate,
            source: 'Agmarknet (data.gov.in)',
            sample: false,
          });
        }
      }
    } catch {
      // API call failed, proceed to sample fallback
    }
  }

  // Fallback clearly labelled as Sample price
  const samplePrice = FALLBACK_PRICES[crop] || 25;
  const today = new Date().toISOString().split('T')[0];

  return NextResponse.json({
    price: samplePrice,
    date: today,
    source: 'Sample price',
    sample: true,
  });
}
