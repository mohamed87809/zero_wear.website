// src/components/checkout/OrderSummary.jsx

import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PackageX, Truck } from 'lucide-react';

import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { selectCartItems, selectCartTotal } from '../../redux/features/cartSlice.js';
import { formatPrice, formatDeliveryEstimate } from '../../utils/shippingHelpers.js';
import {
  applyProductDeliverySettings,
  getOrderDeliverySettings,
  getOrderTotals,
} from '../../utils/deliverySettings.js';

const deliveryLabels = {
  home: 'توصيل إلى المنزل',
  pickup: 'نقطة استلام',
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
  const products = useSelector((state) => state.products.items);
  const cartItems = applyProductDeliverySettings(itemsOverride ?? storedCartItems, products);
  const subtotal = subtotalOverride ?? storedSubtotal;

  const shippingFee = Number.isFinite(shippingInfo?.fee) ? shippingInfo.fee : null;
  const deliverySettings = getOrderDeliverySettings(cartItems);
  const totals = getOrderTotals(
    subtotal,
    shippingFee,
    deliverySettings.includeDeliveryInTotal
  );
  const grandTotal = shippingFee !== null ? totals.displayedOrderTotal : null;
  const shippingLabel = deliveryLabels[deliveryType] || 'التوصيل';

  if (cartItems.length === 0) {
    return (
      <Card lang="ar" dir="rtl" padding="lg" hoverEffect={false} className="flex flex-col items-center gap-4 text-center">
        <PackageX size={36} className="text-[#374151]/40 dark:text-white/30" />
        <div>
          <p className="text-base font-semibold text-[#111827] dark:text-white">
            سلة التسوق فارغة
          </p>
          <p className="mt-1 text-sm text-[#374151] dark:text-white/60">
            أضف منتجات قبل متابعة إتمام الطلب.
          </p>
        </div>
        <Link to="/products">
          <Button variant="primary">تصفح المنتجات</Button>
        </Link>
      </Card>
    );
  }

  return (
    <Card lang="ar" dir="rtl" padding={compact ? 'md' : 'lg'} hoverEffect={false} className="flex flex-col gap-6 text-right">
      {!compact && (
        <h2 className="text-lg font-semibold text-[#111827] dark:text-white">ملخص الطلب</h2>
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
                {item.size} · {item.color} · الكمية {item.quantity}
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
          <span className="text-[#374151] dark:text-white/70">المجموع الفرعي</span>
          <span className="font-medium text-[#111827] dark:text-white">
            {formatPrice(subtotal)}
          </span>
        </div>

        {deliverySettings.showDeliveryPrice && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#374151] dark:text-white/70">{shippingLabel}</span>
            <span className="font-medium text-[#111827] dark:text-white">
              {shippingFee !== null
                ? formatPrice(shippingFee)
                : deliveryType
                  ? 'السعر غير متاح'
                  : 'يُحدد لاحقاً'}
            </span>
          </div>
        )}
        {!deliverySettings.showDeliveryPrice &&
          deliverySettings.includeDeliveryInTotal &&
          shippingFee !== null && (
            <p className="text-sm font-medium text-[#374151] dark:text-white/70">
              التوصيل مشمول في المجموع
            </p>
          )}

        {shippingInfo?.days && (
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-[#374151] dark:text-white/70">
              <Truck size={14} />
              التوصيل المتوقع
            </span>
            <span className="font-medium text-[#111827] dark:text-white">
              {formatDeliveryEstimate(shippingInfo.days)}
            </span>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between border-t border-[#e5e7eb] pt-3 dark:border-white/10">
          <span className="text-base font-semibold text-[#111827] dark:text-white">
            {grandTotal !== null
              ? deliverySettings.includeDeliveryInTotal
                ? 'المجموع الإجمالي'
                : 'المجموع المستحق للمنتجات'
              : 'المجموع الفرعي (لا يشمل التوصيل)'}
          </span>
          <span className="text-lg font-bold text-[#111827] dark:text-white">
            {formatPrice(grandTotal ?? subtotal)}
          </span>
        </div>
        {grandTotal === null ? (
          <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
            لم تُحدد طريقة التوصيل؛ سيتم تأكيد الأجرة قبل الإرسال.
          </p>
        ) : !deliverySettings.includeDeliveryInTotal ? (
          <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
            {deliverySettings.showDeliveryPrice
              ? 'تُدفع أجرة التوصيل بشكل منفصل.'
              : 'أجرة التوصيل غير مشمولة في المجموع الظاهر وسيتم تأكيدها بشكل منفصل.'}
          </p>
        ) : null}
      </div>
    </Card>
  );
}

export default OrderSummary;