// src/config/shipping.js
//
// ⚠️ PLACEHOLDER VALUES — READ BEFORE DEPLOYING ⚠️
// A search for Yassir Express's publicly available merchant tariff sheet
// did not turn up a published per-wilaya price table (unlike Yalidine,
// which does publish one). The numbers below are structural placeholders
// only, grouped by rough distance-from-Constantine zones as a reasonable
// approximation — NOT real Yassir Express pricing.
//
// TO GET REAL PRICES: contact your Yassir Express merchant account
// representative directly, or check your merchant dashboard if you have
// one — they typically quote per-wilaya or per-zone rates once you're
// signed up as a partner.
//
// This is the ONLY file to edit when you have real numbers. Every
// component (CheckoutForm, OrderSummary, Checkout page, BuyNowModal)
// reads shipping data exclusively through shippingHelpers.js, which
// imports from here — so updating these values instantly updates
// pricing everywhere in the app with no other code changes.

const ZONE_RATES = {
  local:       { home: 400,  pickup: 350,  days: 1 }, // Constantine + immediate surroundings
  nearby:      { home: 600,  pickup: 500,  days: 1 }, // Nearby wilayas, short-haul
  regional:    { home: 800,  pickup: 650,  days: 2 }, // Mid-distance wilayas
  distant:     { home: 1100, pickup: 900,  days: 3 }, // Southern / far wilayas
  farSouth:    { home: 1500, pickup: 1200, days: 5 }, // Deep south wilayas
};

const WILAYA_ZONES = {
  Constantine: 'local',
  Mila: 'local',
  'Oum El Bouaghi': 'local',
  'Souk Ahras': 'local',
  Guelma: 'local',

  Annaba: 'nearby',
  Skikda: 'nearby',
  Jijel: 'nearby',
  Batna: 'nearby',
  Khenchela: 'nearby',
  Tébessa: 'nearby',
  Sétif: 'nearby',
  'Bordj Bou Arreridj': 'nearby',
  'El Tarf': 'nearby',

  Alger: 'regional',
  Blida: 'regional',
  Boumerdès: 'regional',
  Tipaza: 'regional',
  Béjaïa: 'regional',
  'Tizi Ouzou': 'regional',
  Bouira: 'regional',
  Médéa: 'regional',
  "M'Sila": 'regional',
  Djelfa: 'regional',
  Biskra: 'regional',
  'El Oued': 'regional',
  Ouargla: 'regional',
  Ghardaïa: 'regional',
  'Ouled Djellal': 'regional',
  Touggourt: 'regional',
  Laghouat: 'regional',
  "El M'Ghair": 'regional',

  Oran: 'distant',
  Mostaganem: 'distant',
  Mascara: 'distant',
  'Sidi Bel Abbès': 'distant',
  Tlemcen: 'distant',
  Tiaret: 'distant',
  Relizane: 'distant',
  Chlef: 'distant',
  'Aïn Defla': 'distant',
  'Aïn Témouchent': 'distant',
  Saïda: 'distant',
  Tissemsilt: 'distant',
  'El Bayadh': 'distant',
  Béchar: 'distant',
  'El Menia': 'distant',
  Naâma: 'distant',
  Adrar: 'distant',

  Tamanrasset: 'farSouth',
  Illizi: 'farSouth',
  Tindouf: 'farSouth',
  Timimoun: 'farSouth',
  'Bordj Badji Mokhtar': 'farSouth',
  'Béni Abbès': 'farSouth',
  'In Salah': 'farSouth',
  'In Guezzam': 'farSouth',
  Djanet: 'farSouth',
};

export const SHIPPING_PRICES = Object.fromEntries(
  Object.entries(WILAYA_ZONES).map(([wilaya, zone]) => [
    wilaya,
    ZONE_RATES[zone],
  ])
);

export const wilayas = Object.keys(WILAYA_ZONES);

export default SHIPPING_PRICES;