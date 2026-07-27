// src/components/product/ProductTabs.jsx

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Truck, MapPin, Clock, RotateCcw, Info } from 'lucide-react';

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'features', label: 'Features' },
  { id: 'delivery', label: 'Delivery Info' },
];

function ProductTabs({ product }) {
  const [activeTab, setActiveTab] = useState('description');

  return (
    <div className="flex flex-col gap-6">
      {/* Tab buttons */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-[#e5e7eb] dark:border-white/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative shrink-0 pb-3 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'text-[#111827] dark:text-white'
                : 'text-[#374151]/60 hover:text-[#111827] dark:text-white/50 dark:hover:text-white'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-[#2563eb]"
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {activeTab === 'description' && (
          <motion.div
            key="description"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm leading-relaxed text-[#374151] dark:text-white/70 sm:text-base">
              {product.description}
            </p>
          </motion.div>
        )}

        {activeTab === 'features' && (
          <motion.div
            key="features"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ul className="flex flex-col gap-3">
              {product.features?.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563eb]/10 text-[#2563eb]">
                    <Check size={12} />
                  </span>
                  <span className="text-sm text-[#374151] dark:text-white/70 sm:text-base">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {activeTab === 'delivery' && (
          <motion.div
            key="delivery"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <Truck size={20} className="text-[#2563eb]" />
              <h3 className="text-base font-semibold text-[#111827] dark:text-white">
                Delivery Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[#e5e7eb] p-4 dark:border-white/10">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">
                    Nationwide Coverage
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#374151] dark:text-white/60">
                    Delivery available to all 58 wilayas in Algeria — home
                    delivery and Yalidine pickup point options available.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#e5e7eb] p-4 dark:border-white/10">
                <Clock size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">
                    Estimated Delivery Time
                  </p>
                  <ul className="mt-1 space-y-0.5 text-xs leading-relaxed text-[#374151] dark:text-white/60">
                    <li>1 day for most northern wilayas</li>
                    <li>2–3 days for high plateaux &amp; some southern wilayas</li>
                    <li>Up to 5 days for the far south</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#e5e7eb] p-4 dark:border-white/10">
                <Info size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">
                    Shipping Fee
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#374151] dark:text-white/60">
                    Shipping cost depends on your wilaya and delivery type
                    (Home or Pickup Point). The exact delivery cost will be
                    calculated automatically during checkout.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#e5e7eb] p-4 dark:border-white/10">
                <RotateCcw size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">
                    Returns
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#374151] dark:text-white/60">
                    {product.delivery?.returnPolicy ||
                      'Products can be returned according to our store return policy.'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ProductTabs;