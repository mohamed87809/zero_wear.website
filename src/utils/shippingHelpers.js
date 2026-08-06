// src/utils/shippingHelpers.js

import { SHIPPING_PRICES } from '../config/shipping.js';

export function calculateShipping(wilaya, deliveryType) {
  if (!wilaya) return null;
  if (deliveryType !== 'home' && deliveryType !== 'pickup') return null;

  const rate = SHIPPING_PRICES[wilaya];
  if (!rate) return null;

  const fee = deliveryType === 'pickup' ? rate.pickup : rate.home;
  return { fee, days: rate.days };
}

export function formatPrice(value, currency = 'DZD') {
  return `${(value || 0).toLocaleString('en-US')} ${currency}`;
}

export function formatDeliveryEstimate(days) {
  if (!days) return '';
  return days === 1 ? '1 day' : `${days} days`;
}

export default {
  calculateShipping,
  formatPrice,
  formatDeliveryEstimate,
};