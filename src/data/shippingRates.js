// src/data/shippingRates.js
//
// Official Yalidine Express tariffs, transcribed directly from the
// provided rate sheet. This is the single source of truth for shipping —
// CheckoutForm's wilaya dropdown and every shipping calculation in the
// app derive from these exact 58 keys, so they can never drift out of
// sync. If Yalidine updates prices, this is the ONLY file to edit.

export const shippingRates = {
  Alger:                 { days: 1, home: 600,  pickup: 400 },
  Blida:                 { days: 1, home: 700,  pickup: 500 },
  Boumerdès:             { days: 1, home: 700,  pickup: 500 },
  Tipaza:                { days: 1, home: 700,  pickup: 500 },
  Chlef:                 { days: 1, home: 900,  pickup: 650 },
  'Oum El Bouaghi':      { days: 1, home: 900,  pickup: 650 },
  Batna:                 { days: 1, home: 900,  pickup: 650 },
  Béjaïa:                { days: 1, home: 900,  pickup: 650 },
  Bouira:                { days: 1, home: 900,  pickup: 650 },
  Tlemcen:               { days: 1, home: 900,  pickup: 650 },
  Tiaret:                { days: 1, home: 900,  pickup: 650 },
  'Tizi Ouzou':          { days: 1, home: 900,  pickup: 650 },
  Jijel:                 { days: 1, home: 900,  pickup: 650 },
  Sétif:                 { days: 1, home: 900,  pickup: 650 },
  Saïda:                 { days: 1, home: 900,  pickup: 650 },
  Skikda:                { days: 1, home: 900,  pickup: 650 },
  'Sidi Bel Abbès':      { days: 1, home: 900,  pickup: 650 },
  Annaba:                { days: 1, home: 900,  pickup: 650 },
  Guelma:                { days: 1, home: 900,  pickup: 650 },
  Constantine:           { days: 1, home: 900,  pickup: 650 },
  Médéa:                 { days: 1, home: 900,  pickup: 650 },
  Mostaganem:            { days: 1, home: 900,  pickup: 650 },
  "M'Sila":              { days: 1, home: 900,  pickup: 650 },
  Mascara:               { days: 1, home: 900,  pickup: 650 },
  Oran:                  { days: 1, home: 900,  pickup: 650 },
  'Bordj Bou Arreridj':  { days: 1, home: 900,  pickup: 650 },
  'El Tarf':             { days: 1, home: 900,  pickup: 650 },
  Tissemsilt:            { days: 1, home: 900,  pickup: 650 },
  Khenchela:             { days: 1, home: 900,  pickup: 650 },
  'Souk Ahras':          { days: 1, home: 900,  pickup: 650 },
  Mila:                  { days: 1, home: 900,  pickup: 650 },
  'Aïn Defla':           { days: 1, home: 900,  pickup: 650 },
  'Aïn Témouchent':      { days: 1, home: 900,  pickup: 650 },
  Relizane:              { days: 2, home: 1050, pickup: 800 },
  Laghouat:              { days: 1, home: 1050, pickup: 800 },
  Biskra:                { days: 1, home: 1050, pickup: 800 },
  Tébessa:               { days: 1, home: 1050, pickup: 800 },
  Djelfa:                { days: 1, home: 1050, pickup: 800 },
  Ouargla:               { days: 1, home: 1050, pickup: 800 },
  'El Oued':             { days: 1, home: 1050, pickup: 800 },
  Ghardaïa:              { days: 1, home: 1050, pickup: 800 },
  'Ouled Djellal':       { days: 1, home: 1050, pickup: 800 },
  Touggourt:             { days: 2, home: 1500, pickup: 1200 },
  "El M'Ghair":          { days: 2, home: 1500, pickup: 1200 },
  'El Menia':            { days: 3, home: 1500, pickup: 1200 },
  Adrar:                 { days: 3, home: 1500, pickup: 1200 },
  Béchar:                { days: 3, home: 1500, pickup: 1200 },
  'El Bayadh':           { days: 2, home: 1700, pickup: 1300 },
  Naâma:                 { days: 3, home: 1700, pickup: 1300 },
  Timimoun:              { days: 5, home: 1700, pickup: 1300 },
  'Bordj Badji Mokhtar': { days: 5, home: 1700, pickup: 1300 },
  'Béni Abbès':          { days: 5, home: 1700, pickup: 1300 },
  Tamanrasset:           { days: 5, home: 1700, pickup: 1300 },
  Illizi:                { days: 5, home: 1700, pickup: 1300 },
  Tindouf:               { days: 5, home: 1700, pickup: 1300 },
  'In Salah':            { days: 5, home: 1700, pickup: 1300 },
  'In Guezzam':          { days: 5, home: 1700, pickup: 1300 },
  Djanet:                { days: 5, home: 1700, pickup: 1300 },
};

export const wilayas = Object.keys(shippingRates);

export default shippingRates;