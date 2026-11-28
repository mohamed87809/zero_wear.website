// src/data/algeriaLocations.js
//
// Single source of truth for Algeria's Wilaya → Commune relationships.
// Consumed by CheckoutForm.jsx (and reusable anywhere else in the app
// that needs this data, e.g. Admin Dashboard shipping zone tools later).
//
// Only Constantine has a verified complete list at present. Other listed
// wilaya arrays are partial; orders must not be accepted without a verified
// complete list. Checkout never falls back to free-text commune entry.

export const wilayaCommunes = {
  Constantine: [
    'Constantine',
    'El Khroub',
    'Hamma Bouziane',
    'Didouche Mourad',
    'Ain Smara',
    'Ibn Ziad',
    'Zighoud Youcef',
    'Beni Hamidene',
    'Ouled Rahmoune',
    'Ain Abid',
    'Ben Badis',
    'Messaoud Boudjeriou',
  ],

  Alger: [
    'Alger Centre',
    'Sidi M\'Hamed',
    'El Madania',
    'Hamma El Annasser',
    'Bab El Oued',
    'Bologhine',
    'Casbah',
    'Oued Koriche',
    'Bir Mourad Raïs',
    'El Biar',
    'Bouzareah',
    'Birkhadem',
    'El Harrach',
    'Baraki',
    'Oued Smar',
    'Bourouba',
    'Hussein Dey',
    'Kouba',
    'Bachdjerrah',
    'Dar El Beïda',
    'Bab Ezzouar',
    'Ben Aknoun',
    'Dely Ibrahim',
    'El Hammamet',
    'Rais Hamidou',
    'Djasr Kasentina',
    'El Mouradia',
    'Hydra',
    'Mohammadia',
    'Bordj El Kiffan',
    'El Marsa',
    'Rouiba',
    'Reghaia',
    'Ain Taya',
    'Bordj El Bahri',
    'El Magharia',
    'Beni Messous',
    'Les Eucalyptus',
    'Birtouta',
    'Tessala El Merdja',
    'Ouled Chebel',
    'Sidi Moussa',
    'Ain Benian',
    'Staoueli',
    'Zeralda',
    'Mahelma',
    'Rahmania',
    'Souidania',
    'Cheraga',
    'Ouled Fayet',
    'El Achour',
    'Draria',
    'Douera',
    'Baba Hassen',
    'Khraicia',
    'Saoula',
  ],

  Oran: [
    'Oran',
    'Bir El Djir',
    'Es Senia',
    'Arzew',
    'Bethioua',
    'Marsat El Hadjadj',
    'Gdyel',
    'Hassi Mefsoukh',
    'Sidi Chami',
    'Boufatis',
    'Mers El Kebir',
    'Ain El Turk',
    'Bousfer',
    'El Ançor',
    'Oued Tlelat',
    'Tafraoui',
    'Sidi Ben Yebka',
    'Misserghin',
    'Boutlelis',
    'Ben Freha',
    'Hassi Bounif',
    'Hassi Ben Okba',
    'Sidi Benyebka',
    'El Braya',
    'El Kerma',
  ],

  Béjaïa: [
    'Béjaïa',
    'Amizour',
    'Barbacha',
    'El Kseur',
    'Tichy',
    'Aokas',
    'Souk El Ténine',
    'Adekar',
    'Sidi Aich',
    'Akbou',
    'Seddouk',
    'Tazmalt',
    'Chemini',
    'Kherrata',
  ],

  'Tizi Ouzou': [
    'Tizi Ouzou',
    'Draa Ben Khedda',
    'Tizi Rached',
    'Ouaguenoun',
    'Azazga',
    'Azeffoun',
    'Boghni',
    'Draa El Mizan',
    'Larbaa Nath Irathen',
    'Ain El Hammam',
    'Maatkas',
    'Ouadhias',
    'Mekla',
    'Freha',
  ],

  Annaba: [
    'Annaba',
    'El Bouni',
    'El Hadjar',
    'Sidi Amar',
    'Berrahal',
    'Chetaibi',
    'Seraidi',
    'Ain Berda',
    'El Eulma (Annaba)',
    'Cheurfa',
  ],

  // Add more wilayas here as their communes are verified.
};

export const wilayasWithCommuneData = Object.keys(wilayaCommunes);
export const completeWilayaCommuneData = new Set(['Constantine']);

export function getCommunesForWilaya(wilaya) {
  return wilayaCommunes[wilaya] || [];
}

export function hasCommuneData(wilaya) {
  return Object.prototype.hasOwnProperty.call(wilayaCommunes, wilaya);
}

export function hasCompleteCommuneData(wilaya) {
  return completeWilayaCommuneData.has(wilaya);
}

export default wilayaCommunes;