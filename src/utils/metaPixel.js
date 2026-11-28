export function trackMetaEvent(eventName, parameters = {}) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return;
  }

  try {
    window.fbq('track', eventName, parameters);
  } catch (error) {
    console.warn(`Meta Pixel event "${eventName}" could not be sent.`, error);
  }
}

export function buildMetaContents(items) {
  return items.map((item) => ({
    id: String(item.id),
    quantity: item.quantity,
    item_price: item.price,
  }));
}

export function buildMetaContentIds(items) {
  return items.map((item) => String(item.id));
}
