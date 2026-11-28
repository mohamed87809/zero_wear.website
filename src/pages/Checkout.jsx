// src/pages/Checkout.jsx

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import CheckoutForm from '../components/checkout/CheckoutForm.jsx';
import OrderSummary from '../components/checkout/OrderSummary.jsx';

import { selectCartItems } from '../redux/features/cartSlice.js';
import { calculateShipping } from '../utils/shippingHelpers.js';
import { usePlaceOrder } from '../hooks/usePlaceOrder.js';
import {
  buildMetaContentIds,
  buildMetaContents,
  trackMetaEvent,
} from '../utils/metaPixel.js';

function Checkout() {
  const navigate = useNavigate();
  const cartItems = useSelector(selectCartItems);
  const [deliveryInfo, setDeliveryInfo] = useState({
    wilaya: '',
    wilayaCode: '',
    commune: '',
    deliveryType: '',
    isLocationValid: false,
  });
  const hasTrackedCheckout = useRef(false);

  const { placeOrderNow, isPlacing, error } = usePlaceOrder();

  useEffect(() => {
    if (cartItems.length === 0 || hasTrackedCheckout.current) return;
    hasTrackedCheckout.current = true;
    trackMetaEvent('InitiateCheckout', {
      content_ids: buildMetaContentIds(cartItems),
      content_type: 'product',
      contents: buildMetaContents(cartItems),
      value: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      currency: 'DZD',
      num_items: cartItems.reduce((count, item) => count + item.quantity, 0),
    });
  }, [cartItems]);

  const shippingInfo = calculateShipping(deliveryInfo.wilaya, deliveryInfo.deliveryType);

  const handleDeliveryChange = useCallback((info) => setDeliveryInfo(info), []);

  const handleValidSubmit = async (customerInfo) => {
    const result = await placeOrderNow(customerInfo);
    if (result.success) {
      navigate('/order-success');
    }
  };

  return (
    <div lang="ar" dir="rtl" className="mx-auto max-w-7xl px-4 py-10 text-right sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-4xl">
          إتمام الطلب
        </h1>
        <p className="text-sm text-[#374151] dark:text-white/60">
          أدخل بياناتك لإكمال طلبك.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-12">
        <div className="order-last lg:order-first lg:col-span-2">
          {cartItems.length > 0 && (
            <CheckoutForm
              onValidSubmit={handleValidSubmit}
              onDeliveryChange={handleDeliveryChange}
              isSubmittingOrder={isPlacing}
              submitDisabled={Boolean(
                (deliveryInfo.wilaya &&
                  deliveryInfo.deliveryType &&
                  !shippingInfo) ||
                  !deliveryInfo.isLocationValid
              )}
            />
          )}
        </div>

        <div className="order-first lg:order-last">
          <OrderSummary shippingInfo={shippingInfo} deliveryType={deliveryInfo.deliveryType} />
        </div>
      </div>
    </div>
  );
}

export default Checkout;