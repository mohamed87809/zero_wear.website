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
  applyProductDeliverySettings,
  getOrderDeliverySettings,
  getOrderTotals,
} from '../utils/deliverySettings.js';
import {
  buildMetaContentIds,
  buildMetaContents,
  trackMetaEvent,
} from '../utils/metaPixel.js';

export function usePlaceOrder() {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartSubtotal = useSelector(selectCartTotal);
  const products = useSelector((state) => state.products.items);

  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState('');
  const hasSubmittedRef = useRef(false);

  const placeOrderNow = async (customerInfo, itemsToOrder = cartItems) => {
    const orderItems = applyProductDeliverySettings(itemsToOrder, products);
    if (hasSubmittedRef.current) {
      return { success: false };
    }
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      setError('لا توجد منتجات في الطلب.');
      return { success: false };
    }
    if (
      orderItems.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !Number.isFinite(item.price) ||
          item.price <= 0
      )
    ) {
      setError('يتضمن الطلب كمية أو سعراً غير صالح.');
      return { success: false };
    }

    const deliveryType = customerInfo.deliveryType || null;
    const shipping = deliveryType
      ? calculateShipping(customerInfo.wilaya, deliveryType)
      : null;
    if (deliveryType && !shipping) {
      setError('يرجى اختيار ولاية وطريقة توصيل صالحتين.');
      return { success: false };
    }

    hasSubmittedRef.current = true;
    setError('');
    setIsPlacing(true);

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingFee = shipping?.fee ?? null;
    const deliverySettings = getOrderDeliverySettings(orderItems);
    const totals = getOrderTotals(
      subtotal,
      shippingFee,
      deliverySettings.includeDeliveryInTotal
    );
    const grandTotal = shipping ? totals.displayedOrderTotal : null;
    const customerPayableTotal = totals.customerPayableTotal;

    try {
      const createdOrder = await createOrder({
        items: orderItems,
        customerInfo,
        total: customerPayableTotal ?? subtotal,
        productSubtotal: subtotal,
        displayedOrderTotal: totals.displayedOrderTotal,
        customerPayableTotal,
        showDeliveryPrice: deliverySettings.showDeliveryPrice,
        includeDeliveryInTotal: deliverySettings.includeDeliveryInTotal,
        deliveryType,
        shippingFee,
        estimatedDeliveryDays: shipping?.days ?? null,
        grandTotal,
        wilaya: customerInfo.wilaya,
        wilayaCode: customerInfo.wilayaCode,
        commune: customerInfo.commune,
      });

      trackMetaEvent('Purchase', {
        content_ids: buildMetaContentIds(orderItems),
        content_type: 'product',
        contents: buildMetaContents(orderItems),
        value: customerPayableTotal ?? subtotal,
        currency: 'DZD',
        num_items: orderItems.reduce((count, item) => count + item.quantity, 0),
      });

      dispatch(placeOrder({
        id: createdOrder.id,
        items: orderItems,
        customerInfo,
        total: customerPayableTotal ?? subtotal,
        productSubtotal: subtotal,
        displayedOrderTotal: totals.displayedOrderTotal,
        customerPayableTotal,
        showDeliveryPrice: deliverySettings.showDeliveryPrice,
        includeDeliveryInTotal: deliverySettings.includeDeliveryInTotal,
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
      setError(err?.message || 'تعذر إرسال الطلب. يرجى المحاولة مجدداً.');
      return { success: false };
    } finally {
      setIsPlacing(false);
    }
  };

  return { placeOrderNow, isPlacing, error, subtotal: cartSubtotal, cartItems };
}

export default usePlaceOrder;