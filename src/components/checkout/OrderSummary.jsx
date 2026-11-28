// src/components/checkout/OrderSummary.jsx

import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PackageX, Truck } from 'lucide-react';

import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { selectCartItems, selectCartTotal } from '../../redux/features/cartSlice.js';
import { formatPrice, formatDeliveryEstimate } from '../../utils/shippingHelpers.js';

const deliveryLabels = {
  home: 'Home Delivery',
  pickup: 'Pickup Point / Stop Desk',
};

function OrderSummary({
  shippingInfo,
  deliveryType,
  compact = false,
  items: itemsOverride,
  subtotal: subtotalOverride,
}) {
  const storedCartItems = useSelector(selectCartItems);
  const storedSubtotal = useSelector(selectCartTotal);
  const cartItems = itemsOverride ?? storedCartItems;
  const subtotal = subtotalOverride ?? storedSubtotal;

  const shippingFee = Number.isFinite(shippingInfo?.fee) ? shippingInfo.fee : null;
  const grandTotal = shippingFee !== null ? subtotal + shippingFee : null;
  const shippingLabel = deliveryLabels[deliveryType] || 'Shipping';

  if (cartItems.length === 0) {
    return (
      <Card padding="lg" hoverEffect={false} className="flex flex-col items-center gap-4 text-center">
        <PackageX size={36} className="text-[#374151]/40 dark:text-white/30" />
        <div>
          <p className="text-base font-semibold text-[#111827] dark:text-white">
            Your cart is empty
          </p>
          <p className="mt-1 text-sm text-[#374151] dark:text-white/60">
            Add some products before proceeding to checkout.
          </p>
        </div>
        <Link to="/products">
          <Button variant="primary">Browse Products</Button>
        </Link>
      </Card>
    );
  }

  return (
    <Card padding={compact ? 'md' : 'lg'} hoverEffect={false} className="flex flex-col gap-6">
      {!compact && (
        <h2 className="text-lg font-semibold text-[#111827] dark:text-white">Order Summary</h2>
      )}

      <div className="flex flex-col gap-4">
        {cartItems.map((item) => (
          <div key={`${item.id}-${item.size}-${item.color}`} className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f9fafb] dark:bg-white/5">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-1 flex-col gap-0.5">
              <p className="line-clamp-1 text-sm font-semibold text-[#111827] dark:text-white">
                {item.name}
              </p>
              <p className="text-xs text-[#374151]/70 dark:text-white/50">
                {item.size} · {item.color} · Qty {item.quantity}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-[#111827] dark:text-white">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 border-t border-[#e5e7eb] pt-4 dark:border-white/10">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#374151] dark:text-white/70">Subtotal</span>
          <span className="font-medium text-[#111827] dark:text-white">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[#374151] dark:text-white/70">{shippingLabel}</span>
          <span className="font-medium text-[#111827] dark:text-white">
            {shippingFee !== null
              ? formatPrice(shippingFee)
              : deliveryType
                ? 'Rate unavailable'
                : 'To be confirmed'}
          </span>
        </div>

        {shippingInfo?.days && (
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-[#374151] dark:text-white/70">
              <Truck size={14} />
              Estimated Delivery
            </span>
            <span className="font-medium text-[#111827] dark:text-white">
              {formatDeliveryEstimate(shippingInfo.days)}
            </span>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between border-t border-[#e5e7eb] pt-3 dark:border-white/10">
          <span className="text-base font-semibold text-[#111827] dark:text-white">
            {grandTotal !== null ? 'Grand Total' : 'Subtotal (delivery excluded)'}
          </span>
          <span className="text-lg font-bold text-[#111827] dark:text-white">
            {formatPrice(grandTotal ?? subtotal)}
          </span>
        </div>
        {grandTotal === null && (
          <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
            Delivery fee is not included and will be confirmed before dispatch.
          </p>
        )}
      </div>
    </Card>
  );
}

export default OrderSummary;