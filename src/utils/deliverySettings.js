export function getProductDeliverySettings(product = {}) {
  return {
    showDeliveryPrice: product.showDeliveryPrice ?? true,
    includeDeliveryInTotal: product.includeDeliveryInTotal ?? true,
  };
}

export function getOrderDeliverySettings(items = []) {
  const settings = items.map(getProductDeliverySettings);

  return {
    showDeliveryPrice:
      settings.length === 0 || settings.some((item) => item.showDeliveryPrice),
    includeDeliveryInTotal:
      settings.length === 0 || settings.every((item) => item.includeDeliveryInTotal),
  };
}

export function applyProductDeliverySettings(items = [], products = []) {
  return items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    return {
      ...item,
      ...getProductDeliverySettings(product || item),
    };
  });
}

export function getOrderTotals(productSubtotal, deliveryFee, includeDeliveryInTotal) {
  const hasDeliveryFee = Number.isFinite(deliveryFee);
  const displayedOrderTotal =
    hasDeliveryFee && includeDeliveryInTotal
      ? productSubtotal + deliveryFee
      : productSubtotal;

  return {
    displayedOrderTotal,
    customerPayableTotal: hasDeliveryFee
      ? productSubtotal + deliveryFee
      : null,
  };
}
