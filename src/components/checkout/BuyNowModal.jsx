// src/components/checkout/BuyNowModal.jsx

import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronDown, CheckCircle2 } from 'lucide-react';

import CheckoutForm from './CheckoutForm.jsx';
import OrderSummary from './OrderSummary.jsx';
import Button from '../ui/Button.jsx';

import { selectActiveModal, closeModal } from '../../redux/features/uiSlice.js';
import { selectCartItems, selectCartTotal } from '../../redux/features/cartSlice.js';
import { calculateShipping, formatPrice } from '../../utils/shippingHelpers.js';
import { usePlaceOrder } from '../../hooks/usePlaceOrder.js';
import {
  applyProductDeliverySettings,
  getOrderDeliverySettings,
  getOrderTotals,
} from '../../utils/deliverySettings.js';

const FORM_ID = 'buy-now-checkout-form';

function BuyNowModal() {
  const dispatch = useDispatch();
  const activeModal = useSelector(selectActiveModal);
  const isOpen = activeModal === 'checkout';

  const cartItems = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const products = useSelector((state) => state.products.items);
  const orderItems = applyProductDeliverySettings(cartItems, products);
  const deliverySettings = getOrderDeliverySettings(orderItems);

  const [deliveryInfo, setDeliveryInfo] = useState({ wilaya: '', deliveryType: '' });
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { placeOrderNow, isPlacing, error } = usePlaceOrder();

  const handleClose = useCallback(() => {
    if (isPlacing) return;
    setIsSuccess(false);
    setIsSummaryOpen(false);
    setDeliveryInfo({
      wilaya: '',
      wilayaCode: '',
      commune: '',
      deliveryType: '',
      isLocationValid: false,
    });
    dispatch(closeModal());
  }, [
    isPlacing,
    dispatch,
    setIsSuccess,
    setIsSummaryOpen,
    setDeliveryInfo,
  ]);

  const shippingInfo = calculateShipping(deliveryInfo.wilaya, deliveryInfo.deliveryType);
  const totals = getOrderTotals(
    subtotal,
    shippingInfo?.fee,
    deliverySettings.includeDeliveryInTotal
  );
  const grandTotal = shippingInfo ? totals.displayedOrderTotal : null;
  const totalLabel =
    grandTotal === null
      ? 'المجموع الفرعي (لا يشمل التوصيل)'
      : deliverySettings.includeDeliveryInTotal
        ? 'المجموع الإجمالي'
        : 'المجموع الفرعي (التوصيل منفصل)';

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  const handleValidSubmit = async (data) => {
    const result = await placeOrderNow(data);
    if (result.success) {
      setIsSuccess(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#111827]/60 backdrop-blur-sm"
          />

          <motion.div
            lang="ar"
            dir="rtl"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-[#0b0b0f] sm:m-4 sm:max-h-[85vh] sm:max-w-lg sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e5e7eb] px-5 py-4 dark:border-white/10">
              <h2 className="text-base font-semibold text-[#111827] dark:text-white">
                {isSuccess ? 'تم تأكيد الطلب' : 'أكمل طلبك'}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="إغلاق إتمام الطلب"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#374151] transition-colors hover:bg-[#f9fafb] dark:text-white/70 dark:hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            {isSuccess ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-14 text-center">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-[#16a34a]/10"
                >
                  <CheckCircle2 size={32} className="text-[#16a34a]" />
                </motion.div>
                <div>
                  <p className="text-lg font-semibold text-[#111827] dark:text-white">
                    شكراً لك! تم تأكيد طلبك.
                  </p>
                  <p className="mt-1 text-sm text-[#374151] dark:text-white/60">
                    سنتواصل معك قريباً لتأكيد تفاصيل التوصيل.
                  </p>
                </div>
                <Button variant="primary" onClick={handleClose} className="mt-2">
                  متابعة التسوق
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5">
                  {/* Collapsible order summary */}
                  <button
                    type="button"
                    onClick={() => setIsSummaryOpen((prev) => !prev)}
                    className="mb-4 flex w-full items-center justify-between rounded-2xl border border-[#e5e7eb] px-4 py-3 dark:border-white/10"
                  >
                    <span className="text-sm font-medium text-[#111827] dark:text-white">
                      {cartItems.length} منتجات · {totalLabel}{' '}
                      <span className="font-bold">
                        {formatPrice(grandTotal !== null ? grandTotal : subtotal)}
                      </span>
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[#374151] transition-transform dark:text-white/60 ${
                        isSummaryOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isSummaryOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mb-4 overflow-hidden"
                      >
                        <OrderSummary
                          shippingInfo={shippingInfo}
                          deliveryType={deliveryInfo.deliveryType}
                          compact
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <CheckoutForm
                    formId={FORM_ID}
                    hideSubmitButton
                    onDeliveryChange={setDeliveryInfo}
                    onValidSubmit={handleValidSubmit}
                    isSubmittingOrder={isPlacing}
                  />

                  {error && (
                    <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                      {error}
                    </p>
                  )}
                </div>

                {/* Sticky footer */}
                <div className="border-t border-[#e5e7eb] px-5 py-4 dark:border-white/10">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-[#374151] dark:text-white/70">{totalLabel}</span>
                    <span className="text-lg font-bold text-[#111827] dark:text-white">
                      {formatPrice(grandTotal !== null ? grandTotal : subtotal)}
                    </span>
                  </div>
                  {grandTotal === null ? (
                    <p className="mb-3 text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
                      لم تُحدد طريقة التوصيل؛ سيتم تأكيد الأجرة قبل الإرسال.
                    </p>
                  ) : !deliverySettings.includeDeliveryInTotal ? (
                    <p className="mb-3 text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
                      {deliverySettings.showDeliveryPrice
                        ? 'تُدفع أجرة التوصيل بشكل منفصل.'
                        : 'أجرة التوصيل غير مشمولة في المجموع الظاهر وسيتم تأكيدها بشكل منفصل.'}
                    </p>
                  ) : null}
                  <Button
                    type="submit"
                    form={FORM_ID}
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isPlacing}
                    disabled={
                      cartItems.length === 0 ||
                      isPlacing ||
                      Boolean(deliveryInfo.deliveryType && !shippingInfo) ||
                      !deliveryInfo.isLocationValid
                    }
                  >
                    تأكيد الطلب
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default BuyNowModal;