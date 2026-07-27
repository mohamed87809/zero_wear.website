// src/hooks/usePlaceOrder.js
//
// Shared order-placement logic, used by both the in-page BuyNowModal and
// the legacy /checkout page — avoids duplicating the same shipping
// calculation + Firestore write + Redux cleanup in two places. Also owns
// the "prevent duplicate orders" guard, so a fast double-click on Confirm
// can never create two orders.

import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { selectCartItems, selectCartTotal, clearCart } from '../redux/features/cartSlice.js';
import { placeOrder } from '../redux/features/ordersSlice.js';
import { createOrder } from '../services/ordersService.js';
import { calculateShipping } from '../utils/shippingHelpers.js';

export function usePlaceOrder() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);

  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState('');
  const hasSubmittedRef = useRef(false);

  const placeOrderNow = async (customerInfo) => {
    if (hasSubmittedRef.current) {
      return { success: false }; // silently ignore a duplicate/double-click
    }
    if (cartItems.length === 0) {
      setError('Your cart is empty.');
      return { success: false };
    }

    const shipping = calculateShipping(customerInfo.wilaya, customerInfo.deliveryType);
    if (!shipping) {
      setError('Please select a valid wilaya and delivery method.');
      return { success: false };
    }

    hasSubmittedRef.current = true;
    setError('');
    setIsPlacing(true);

    const shippingFee = shipping.fee;
    const grandTotal = subtotal + shippingFee;

    try {
      await createOrder({
        items: cartItems,
        customerInfo,
        total: grandTotal,
        deliveryType: customerInfo.deliveryType,
        shippingFee,
        estimatedDeliveryDays: shipping.days,
        grandTotal,
        wilaya: customerInfo.wilaya,
        commune: customerInfo.commune,
      });

      dispatch(placeOrder({ items: cartItems, customerInfo, total: grandTotal }));
      dispatch(clearCart());

      setIsPlacing(false);
      return { success: true };
    } catch (err) {
      hasSubmittedRef.current = false; // allow retry after a genuine failure
      setIsPlacing(false);
      setError(err?.message || 'Failed to place your order. Please try again.');
      return { success: false };
    }
  };

  return { placeOrderNow, isPlacing, error, subtotal, cartItems };
}

export default usePlaceOrder;