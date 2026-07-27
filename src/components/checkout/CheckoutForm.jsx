// src/components/checkout/CheckoutForm.jsx

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { Home, Package, Check } from 'lucide-react';

import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { setCustomerInfo } from '../../redux/features/ordersSlice.js';
import { wilayas } from '../../data/shippingRates.js';

const deliveryOptions = [
  {
    value: 'home',
    icon: Home,
    title: 'Home Delivery',
    description: 'Delivered directly to your address.',
  },
  {
    value: 'pickup',
    icon: Package,
    title: 'Office Pickup',
    description: 'Collect your order from the nearest Yalidine office.',
  },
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
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      wilaya: '',
      commune: '',
      address: '',
      deliveryType: '', // no default — must be actively chosen
    },
    mode: 'onBlur',
  });

  const currentWilaya = watch('wilaya');
  const currentDeliveryType = watch('deliveryType');
  const isHomeDelivery = currentDeliveryType === 'home';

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

      <Input
        label="Commune"
        required
        placeholder="e.g. Bab Ezzouar"
        error={errors.commune?.message}
        {...register('commune', {
          required: 'Commune is required',
          minLength: { value: 2, message: 'Commune must be at least 2 characters' },
        })}
      />

      {/* Address — required only for Home Delivery, hidden entirely for
          Office Pickup since Yalidine picks up from their own office,
          not the customer's home. */}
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

      {/* Delivery method — selectable cards */}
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

            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  setValue('deliveryType', option.value, { shouldValidate: true })
                }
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

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    isSelected
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-[#f9fafb] text-[#374151] dark:bg-white/5 dark:text-white/70'
                  }`}
                >
                  <Icon size={18} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">
                    {option.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#374151] dark:text-white/60">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {errors.deliveryType && (
          <p className="text-xs font-medium text-red-500">{errors.deliveryType.message}</p>
        )}
      </div>

      {!hideSubmitButton && (
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          className="mt-2"
        >
          Continue to Confirm Order
        </Button>
      )}
    </form>
  );
}

export default CheckoutForm;