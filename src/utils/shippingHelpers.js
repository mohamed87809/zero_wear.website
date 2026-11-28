// src/utils/shippingHelpers.js

import { shippingRates } from '../data/shippingRates.js';

export function calculateShipping(wilaya, deliveryType) {
  if (!wilaya) return null;
  if (deliveryType !== 'home' && deliveryType !== 'pickup') return null;

  const rate = shippingRates[wilaya];
  if (!rate) return null;

  const fee = deliveryType === 'pickup' ? rate.pickup : rate.home;
  if (!Number.isFinite(fee) || !Number.isFinite(rate.days)) return null;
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