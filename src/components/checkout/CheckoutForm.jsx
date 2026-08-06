// src/components/checkout/CheckoutForm.jsx

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { Home, Package, Check } from 'lucide-react';

import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import SearchableSelect from '../ui/SearchableSelect.jsx';
import { setCustomerInfo } from '../../redux/features/ordersSlice.js';
import { shippingRates } from '../../data/shippingRates.js';
import { getCommunesForWilaya, hasCommuneData } from '../../data/algeriaLocations.js';
import { formatPrice } from '../../utils/shippingHelpers.js';
import { wilayas } from '../../config/shipping.js';

const deliveryOptions = [
  { value: 'home', icon: Home, title: 'Home Delivery', description: 'Delivered directly to your address.' },
  { value: 'pickup', icon: Package, title: 'Office Pickup', description: 'Collect your order from the nearest Yalidine office.' },
];

function CheckoutForm({
  onValidSubmit,
  onDeliveryChange,
  isSubmittingOrder = false,
  formId = 'checkout-form',
  hideSubmitButton = false,
}) {
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      wilaya: '',
      commune: '',
      address: '',
      deliveryType: '',
    },
    mode: 'onBlur',
  });

  const currentWilaya = watch('wilaya');
  const currentDeliveryType = watch('deliveryType');
  const isHomeDelivery = currentDeliveryType === 'home';

  const rateForWilaya = currentWilaya ? shippingRates[currentWilaya] : null;
  const communeOptions = currentWilaya ? getCommunesForWilaya(currentWilaya) : [];
  const wilayaHasCommuneData = currentWilaya ? hasCommuneData(currentWilaya) : true;

  // Reset the commune whenever the wilaya changes — a commune from the
  // previous wilaya must never remain selected once it's no longer valid.
  useEffect(() => {
    setValue('commune', '');
  }, [currentWilaya, setValue]);

  useEffect(() => {
    onDeliveryChange?.({ wilaya: currentWilaya, deliveryType: currentDeliveryType });
  }, [currentWilaya, currentDeliveryType, onDeliveryChange]);

  const onSubmit = async (data) => {
    dispatch(setCustomerInfo(data));
    await onValidSubmit?.(data);
  };

  const isLoading = isSubmitting || isSubmittingOrder;

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Input
        label="Full Name"
        required
        placeholder="e.g. Mohamed Benali"
        error={errors.fullName?.message}
        {...register('fullName', {
          required: 'Full name is required',
          minLength: { value: 3, message: 'Full name must be at least 3 characters' },
        })}
      />

      <Input
        label="Phone Number"
        type="tel"
        required
        placeholder="e.g. 0555 123 456"
        error={errors.phone?.message}
        {...register('phone', {
          required: 'Phone number is required',
          pattern: {
            value: /^(?:\+213|0)(5|6|7)[0-9]{8}$/,
            message: 'Enter a valid Algerian phone number',
          },
        })}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="wilaya" className="text-sm font-medium text-[#111827] dark:text-white">
          Wilaya<span className="ml-0.5 text-red-500">*</span>
        </label>
        <select
          id="wilaya"
          aria-invalid={!!errors.wilaya}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-offset-1 dark:bg-white/5 dark:text-white ${
            errors.wilaya
              ? 'border-red-400 focus:ring-red-400'
              : 'border-[#e5e7eb] focus:ring-[#2563eb] dark:border-white/10'
          }`}
          {...register('wilaya', { required: 'Please select your wilaya' })}
        >
          <option value="">Select your wilaya</option>
          {wilayas.map((wilaya) => (
            <option key={wilaya} value={wilaya}>
              {wilaya}
            </option>
          ))}
        </select>
        {errors.wilaya && (
          <p className="text-xs font-medium text-red-500">{errors.wilaya.message}</p>
        )}
      </div>

      {/* Commune — searchable dropdown, scoped to the selected wilaya.
          Falls back to free text only if this wilaya has no verified
          commune list yet in algeriaLocations.js, so the field is never
          silently empty or broken. */}
      {currentWilaya && wilayaHasCommuneData ? (
        <Controller
          name="commune"
          control={control}
          rules={{ required: 'Please select your commune' }}
          render={({ field }) => (
            <SearchableSelect
              label="Commune"
              required
              placeholder={`Select a commune in ${currentWilaya}`}
              options={communeOptions}
              value={field.value}
              onChange={field.onChange}
              error={errors.commune?.message}
              disabled={!currentWilaya}
            />
          )}
        />
      ) : (
        <Input
          label="Commune"
          required
          placeholder={currentWilaya ? 'e.g. Bab Ezzouar' : 'Select a wilaya first'}
          disabled={!currentWilaya}
          error={errors.commune?.message}
          {...register('commune', {
            required: 'Commune is required',
            minLength: { value: 2, message: 'Commune must be at least 2 characters' },
          })}
        />
      )}

      {isHomeDelivery && (
        <Input
          label="Address"
          required
          placeholder="Street name, building, apartment number..."
          error={errors.address?.message}
          {...register('address', {
            validate: (value) => {
              if (watch('deliveryType') !== 'home') return true;
              if (!value || value.trim().length < 5) {
                return 'Please enter a more detailed address';
              }
              return true;
            },
          })}
        />
      )}

      {/* Delivery method — selectable cards with live per-wilaya pricing */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#111827] dark:text-white">
          Delivery Method<span className="ml-0.5 text-red-500">*</span>
        </label>

        <input
          type="hidden"
          {...register('deliveryType', { required: 'Please choose a delivery method' })}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {deliveryOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = currentDeliveryType === option.value;
            const price = rateForWilaya ? rateForWilaya[option.value] : null;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setValue('deliveryType', option.value, { shouldValidate: true })}
                aria-pressed={isSelected}
                className={`relative flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[#2563eb] bg-[#2563eb]/5 ring-1 ring-[#2563eb] dark:bg-[#2563eb]/10'
                    : 'border-[#e5e7eb] hover:border-[#111827]/40 dark:border-white/10 dark:hover:border-white/30'
                }`}
              >
                {isSelected && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#2563eb] text-white">
                    <Check size={12} />
                  </span>
                )}

                <div className="flex items-center justify-between gap-2 pr-6">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        isSelected
                          ? 'bg-[#2563eb] text-white'
                          : 'bg-[#f9fafb] text-[#374151] dark:bg-white/5 dark:text-white/70'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">
                      {option.title}
                    </p>
                  </div>

                  {price !== null ? (
                    <span className={`shrink-0 text-sm font-bold ${isSelected ? 'text-[#2563eb]' : 'text-[#111827] dark:text-white'}`}>
                      {formatPrice(price)}
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs font-medium text-[#9ca3af] dark:text-white/40">
                      Select wilaya
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[#374151] dark:text-white/60">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>

        {errors.deliveryType && (
          <p className="text-xs font-medium text-red-500">{errors.deliveryType.message}</p>
        )}
      </div>

      {!hideSubmitButton && (
        <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isLoading} className="mt-2">
          Continue to Confirm Order
        </Button>
      )}
    </form>
  );
}

export default CheckoutForm;