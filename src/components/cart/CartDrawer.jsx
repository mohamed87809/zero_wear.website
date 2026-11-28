// src/components/cart/CartDrawer.jsx

import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

import Button from '../ui/Button.jsx';
import {
  selectCartItems,
  selectCartTotal,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
} from '../../redux/features/cartSlice.js';
import {
  selectIsCartDrawerOpen,
  closeCartDrawer,
  openModal,
} from '../../redux/features/uiSlice.js';
import { formatPrice } from '../../utils/shippingHelpers.js';
import {
  buildMetaContentIds,
  buildMetaContents,
  trackMetaEvent,
} from '../../utils/metaPixel.js';

function CartDrawer() {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsCartDrawerOpen);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);

  const handleClose = () => dispatch(closeCartDrawer());

  const handleCheckout = () => {
    trackMetaEvent('InitiateCheckout', {
      content_ids: buildMetaContentIds(items),
      content_type: 'product',
      contents: buildMetaContents(items),
      value: subtotal,
      currency: 'DZD',
      num_items: items.reduce((count, item) => count + item.quantity, 0),
    });
    dispatch(closeCartDrawer());
    dispatch(openModal({ name: 'checkout' }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-[#111827]/50"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl dark:bg-[#0b0b0f]"
          >
            <div className="flex items-center justify-between border-b border-[#e5e7eb] px-5 py-4 dark:border-white/10">
              <h2 className="text-base font-semibold text-[#111827] dark:text-white">
                Your Cart {items.length > 0 && `(${items.length})`}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#374151] hover:bg-[#f9fafb] dark:text-white/70 dark:hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f9fafb] text-[#374151] dark:bg-white/5 dark:text-white/50">
                  <ShoppingBag size={24} />
                </div>
                <p className="text-sm text-[#374151] dark:text-white/60">Your cart is empty.</p>
                <Link to="/products" onClick={handleClose}>
                  <Button variant="primary">Browse Products</Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <div className="flex flex-col gap-5">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-3">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f9fafb] dark:bg-white/5">
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        </div>

                        <div className="flex flex-1 flex-col gap-1">
                          <p className="line-clamp-1 text-sm font-semibold text-[#111827] dark:text-white">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#374151]/70 dark:text-white/50">
                            {item.size} · {item.color}
                          </p>

                          <div className="mt-1 flex items-center justify-between">
                            <div className="flex items-center gap-2 rounded-lg border border-[#e5e7eb] px-1.5 py-1 dark:border-white/10">
                              <button
                                type="button"
                                onClick={() =>
                                  dispatch(
                                    decrementQuantity({ id: item.id, size: item.size, color: item.color })
                                  )
                                }
                                aria-label={item.quantity <= 1 ? 'Remove item' : 'Decrease quantity'}
                                className="flex h-6 w-6 items-center justify-center rounded text-[#111827] hover:bg-[#f9fafb] dark:text-white dark:hover:bg-white/10"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="w-5 text-center text-xs font-semibold text-[#111827] dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  dispatch(
                                    incrementQuantity({ id: item.id, size: item.size, color: item.color })
                                  )
                                }
                                aria-label="Increase quantity"
                                className="flex h-6 w-6 items-center justify-center rounded text-[#111827] hover:bg-[#f9fafb] dark:text-white dark:hover:bg-white/10"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#111827] dark:text-white">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            dispatch(removeFromCart({ id: item.id, size: item.size, color: item.color }))
                          }
                          aria-label="Remove from cart"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#374151]/50 hover:text-red-500 dark:text-white/40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#e5e7eb] px-5 py-4 dark:border-white/10">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-[#374151] dark:text-white/70">Subtotal</span>
                    <span className="text-base font-bold text-[#111827] dark:text-white">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <Button variant="primary" size="lg" fullWidth onClick={handleCheckout}>
                    Proceed to Checkout
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default CartDrawer;