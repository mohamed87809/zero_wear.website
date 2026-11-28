// src/config/shipping.js
import { shippingRates } from '../data/shippingRates.js';

// Keep the existing config exports while deriving them from the tariff source.
export const SHIPPING_PRICES = shippingRates;
export const wilayas = Object.keys(shippingRates);

export default SHIPPING_PRICES;