// src/hooks/usePlaceOrder.js
//
// Shared by the product-page Buy Now flow and the cart checkout. Keeps the
// shipping calculation, Firestore write, and duplicate-submission guard in
// one place; only cart checkout clears the cart after a successful order.

import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { selectCartItems, selectCartTotal, clearCart } from '../redux/features/cartSlice.js';
import { placeOrder } from '../redux/features/ordersSlice.js';
import { createOrder } from '../services/ordersService.js';
import { calculateShipping } from '../utils/shippingHelpers.js';
import {
  buildMetaContentIds,
  buildMetaContents,
  trackMetaEvent,
} from '../utils/metaPixel.js';

export function usePlaceOrder() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartSubtotal = useSelector(selectCartTotal);

  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState('');
  const hasSubmittedRef = useRef(false);

  const placeOrderNow = async (customerInfo, itemsToOrder = cartItems) => {
    if (hasSubmittedRef.current) {
      return { success: false };
    }
    if (!Array.isArray(itemsToOrder) || itemsToOrder.length === 0) {
      setError('There are no items to order.');
      return { success: false };
    }
    if (
      itemsToOrder.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !Number.isFinite(item.price) ||
          item.price <= 0
      )
    ) {
      setError('The order contains an invalid product quantity or price.');
      return { success: false };
    }

    const deliveryType = customerInfo.deliveryType || null;
    const shipping = deliveryType
      ? calculateShipping(customerInfo.wilaya, deliveryType)
      : null;
    if (deliveryType && !shipping) {
      setError('Please select a valid wilaya and delivery method.');
      return { success: false };
    }

    hasSubmittedRef.current = true;
    setError('');
    setIsPlacing(true);

    const subtotal = itemsToOrder.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingFee = shipping?.fee ?? null;
    const grandTotal = shipping ? subtotal + shippingFee : null;

    try {
      const createdOrder = await createOrder({
        items: itemsToOrder,
        customerInfo,
        total: grandTotal ?? subtotal,
        deliveryType,
        shippingFee,
        estimatedDeliveryDays: shipping?.days ?? null,
        grandTotal,
        wilaya: customerInfo.wilaya,
        commune: customerInfo.commune,
      });

      trackMetaEvent('Purchase', {
        content_ids: buildMetaContentIds(itemsToOrder),
        content_type: 'product',
        contents: buildMetaContents(itemsToOrder),
        value: grandTotal ?? subtotal,
        currency: 'DZD',
        num_items: itemsToOrder.reduce((count, item) => count + item.quantity, 0),
      });

      dispatch(placeOrder({
        id: createdOrder.id,
        items: itemsToOrder,
        customerInfo,
        total: grandTotal ?? subtotal,
        shippingFee,
        deliveryType,
        estimatedDeliveryDays: shipping?.days ?? null,
        createdAt: createdOrder.createdAt,
        status: createdOrder.status,
      }));
      if (itemsToOrder === cartItems) dispatch(clearCart());

      return { success: true, order: createdOrder };
    } catch (err) {
      hasSubmittedRef.current = false;
      setError(err?.message || 'Failed to place your order. Please try again.');
      return { success: false };
    } finally {
      setIsPlacing(false);
    }
  };

  return { placeOrderNow, isPlacing, error, subtotal: cartSubtotal, cartItems };
}

export default usePlaceOrder;