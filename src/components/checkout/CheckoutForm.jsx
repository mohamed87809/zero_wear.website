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
  { value: 'pickup', icon: Package, title: 'Pickup Point / Stop Desk', description: 'Collect your order from a Yalidine pickup point.' },
];

function CheckoutForm({
  onValidSubmit,
  onDeliveryChange,
  isSubmittingOrder = false,
  formId = 'checkout-form',
  hideSubmitButton = false,
  submitDisabled = false,
  submitLabel = 'Continue to Confirm Order',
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
    if (submitDisabled) return;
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
          validate: (value) => {
            const normalizedPhone = value.replace(/[\s-]/g, '');
            return /^(?:\+213|0)(5|6|7)[0-9]{8}$/.test(normalizedPhone)
              || 'Enter a valid Algerian phone number';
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
          aria-describedby={errors.wilaya ? 'wilaya-error' : undefined}
          className={`w-full rounded-xl border px-4 py-3 text-sm text-[#111827] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-[#0b0b0f] dark:[color-scheme:dark] ${
            errors.wilaya
              ? 'border-red-400 bg-white focus:ring-red-400 dark:border-red-400 dark:bg-[#111827] dark:text-white'
              : 'border-[#d1d5db] bg-white focus:ring-[#2563eb] dark:border-white/20 dark:bg-[#111827] dark:text-white'
          }`}
          {...register('wilaya', { required: 'Please select your wilaya' })}
        >
          <option value="" className="bg-white text-[#6b7280] dark:bg-[#111827] dark:text-white/60">Select your wilaya</option>
          {wilayas.map((wilaya) => (
            <option key={wilaya} value={wilaya} className="bg-white text-[#111827] dark:bg-[#111827] dark:text-white">
              {wilaya}
            </option>
          ))}
        </select>
        {errors.wilaya && (
          <p id="wilaya-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">{errors.wilaya.message}</p>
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
              if (!isHomeDelivery) return true;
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
          Delivery Method <span className="font-normal text-[#6b7280] dark:text-white/60">(optional)</span>
        </label>

        <input type="hidden" {...register('deliveryType')} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {deliveryOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = currentDeliveryType === option.value;
            const price = rateForWilaya?.[option.value];
            const hasPrice = Number.isFinite(price);

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setValue('deliveryType', option.value, { shouldValidate: true })}
                disabled={Boolean(currentWilaya && !hasPrice)}
                aria-pressed={isSelected}
                className={`relative flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0b0f] ${
                  isSelected
                    ? 'border-[#2563eb] bg-[#2563eb]/5 ring-1 ring-[#2563eb] dark:bg-[#2563eb]/10'
                    : 'border-[#d1d5db] bg-white hover:border-[#111827]/40 dark:border-white/20 dark:bg-[#111827] dark:hover:border-white/40'
                } ${
                  currentWilaya && !hasPrice
                    ? 'cursor-not-allowed opacity-60'
                    : 'cursor-pointer'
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
                    <p className={`text-sm font-semibold ${isSelected ? 'text-[#111827] dark:text-white' : 'text-[#111827] dark:text-white'}`}>
                      {option.title}
                    </p>
                  </div>

                  {hasPrice ? (
                    <span className={`shrink-0 text-sm font-bold ${isSelected ? 'text-[#2563eb]' : 'text-[#111827] dark:text-white'}`}>
                      {formatPrice(price)}
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs font-medium text-[#9ca3af] dark:text-white/40">
                      {currentWilaya ? 'Unavailable' : 'Select wilaya'}
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/70">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>

        {!currentDeliveryType && (
          <p className="text-xs leading-relaxed text-[#4b5563] dark:text-white/60">
            Choose a delivery method now, or leave it unselected. The delivery fee will be confirmed before dispatch.
          </p>
        )}
      </div>

      {!hideSubmitButton && (
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          disabled={submitDisabled}
          className="mt-2"
        >
          {submitLabel}
        </Button>
      )}
    </form>
  );
}

export default CheckoutForm;