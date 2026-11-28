// src/components/checkout/CheckoutForm.jsx

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Home, Package, Check } from 'lucide-react';

import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import SearchableSelect from '../ui/SearchableSelect.jsx';
import { setCustomerInfo } from '../../redux/features/ordersSlice.js';
import { shippingRates } from '../../data/shippingRates.js';
import {
  getCommunesForWilaya,
  hasCompleteCommuneData,
} from '../../data/algeriaLocations.js';
import { formatPrice } from '../../utils/shippingHelpers.js';
import { algerianWilayas, getWilayaByCode } from '../../data/algerianWilayas.js';
import { selectCartItems } from '../../redux/features/cartSlice.js';
import {
  applyProductDeliverySettings,
  getOrderDeliverySettings,
} from '../../utils/deliverySettings.js';

const deliveryOptions = [
  { value: 'home', icon: Home, title: 'توصيل إلى المنزل', description: 'يُسلّم الطلب مباشرة إلى عنوانك.' },
  { value: 'pickup', icon: Package, title: 'نقطة استلام', description: 'استلم طلبك من نقطة ياليدين.' },
];

function CheckoutForm({
  onValidSubmit,
  onDeliveryChange,
  isSubmittingOrder = false,
  formId = 'checkout-form',
  hideSubmitButton = false,
  submitDisabled = false,
  submitLabel = 'تأكيد الطلب',
  items: itemsOverride,
}) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const products = useSelector((state) => state.products.items);
  const deliverySettings = getOrderDeliverySettings(
    applyProductDeliverySettings(itemsOverride ?? cartItems, products)
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      wilayaCode: '',
      commune: '',
      address: '',
      deliveryType: '',
    },
    mode: 'onBlur',
  });

  const currentWilayaCode = watch('wilayaCode');
  const selectedWilaya = getWilayaByCode(currentWilayaCode);
  const currentWilaya = selectedWilaya?.rateKey || '';
  const currentCommune = watch('commune');
  const currentDeliveryType = watch('deliveryType');
  const isHomeDelivery = currentDeliveryType === 'home';

  const rateForWilaya = currentWilaya ? shippingRates[currentWilaya] : null;
  const communeOptions = currentWilaya ? getCommunesForWilaya(currentWilaya) : [];
  const hasCompleteCommunes = currentWilaya
    ? hasCompleteCommuneData(currentWilaya)
    : false;
  const hasValidLocation =
    Boolean(selectedWilaya) &&
    hasCompleteCommunes &&
    communeOptions.includes(currentCommune);

  const wilayaRegistration = register('wilayaCode', {
    required: 'يرجى اختيار الولاية.',
    validate: (value) => getWilayaByCode(value) || 'يرجى اختيار ولاية صحيحة.',
  });

  useEffect(() => {
    onDeliveryChange?.({
      wilaya: currentWilaya,
      wilayaCode: currentWilayaCode || '',
      commune: currentCommune || '',
      deliveryType: currentDeliveryType || '',
      isLocationValid: hasValidLocation,
    });
  }, [
    currentWilaya,
    currentWilayaCode,
    currentCommune,
    currentDeliveryType,
    hasValidLocation,
    onDeliveryChange,
  ]);

  const onSubmit = async (data) => {
    if (!hasValidLocation) {
      setError('commune', {
        type: 'validate',
        message: 'لا يمكن إكمال الطلب حتى تتوفر قائمة بلديات معتمدة لهذه الولاية.',
      });
      return;
    }
    if (submitDisabled) return;

    const wilaya = getWilayaByCode(data.wilayaCode);
    if (!wilaya || !communeOptions.includes(data.commune)) {
      setError('commune', {
        type: 'validate',
        message: 'يرجى اختيار ولاية وبلدية صالحتين.',
      });
      return;
    }

    const customerInfo = {
      ...data,
      wilayaCode: wilaya.code,
      wilaya: wilaya.rateKey,
    };
    dispatch(setCustomerInfo(customerInfo));
    await onValidSubmit?.(customerInfo);
  };

  const isLoading = isSubmitting || isSubmittingOrder;

  return (
    <form id={formId} lang="ar" dir="rtl" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 text-right">
      <Input
        label="الاسم الكامل"
        required
        placeholder="أدخل اسمك الكامل"
        error={errors.fullName?.message}
        {...register('fullName', {
          required: 'الاسم الكامل مطلوب.',
          minLength: { value: 3, message: 'يجب ألا يقل الاسم عن 3 أحرف.' },
        })}
      />

      <Input
        label="رقم الهاتف"
        type="tel"
        required
        dir="ltr"
        placeholder="0555 123 456"
        error={errors.phone?.message}
        {...register('phone', {
          required: 'رقم الهاتف مطلوب.',
          validate: (value) => {
            const normalizedPhone = value.replace(/[\s-]/g, '');
            return /^(?:\+213|0)(5|6|7)[0-9]{8}$/.test(normalizedPhone)
              || 'يرجى إدخال رقم هاتف جزائري صحيح.';
          },
        })}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${formId}-wilaya`} className="text-sm font-medium text-[#111827] dark:text-white">
          الولاية<span className="mr-0.5 text-red-500">*</span>
        </label>
        <select
          id={`${formId}-wilaya`}
          aria-invalid={!!errors.wilayaCode}
          aria-describedby={errors.wilayaCode ? `${formId}-wilaya-error` : undefined}
          dir="ltr"
          className={`w-full rounded-xl border px-4 py-3 text-left text-sm text-[#111827] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-[#0b0b0f] dark:[color-scheme:dark] ${
            errors.wilayaCode
              ? 'border-red-400 bg-white focus:ring-red-400 dark:border-red-400 dark:bg-[#111827] dark:text-white'
              : 'border-[#d1d5db] bg-white focus:ring-[#2563eb] dark:border-white/20 dark:bg-[#111827] dark:text-white'
          }`}
          {...wilayaRegistration}
          onChange={(event) => {
            wilayaRegistration.onChange(event);
            setValue('commune', '');
            clearErrors('commune');
          }}
        >
          <option value="" className="bg-white text-[#6b7280] dark:bg-[#111827] dark:text-white/60">اختر الولاية</option>
          {algerianWilayas.map((wilaya) => (
            <option key={wilaya.code} value={wilaya.code} className="bg-white text-[#111827] dark:bg-[#111827] dark:text-white">
              {wilaya.code} - {wilaya.name}
            </option>
          ))}
        </select>
        {errors.wilayaCode && (
          <p id={`${formId}-wilaya-error`} role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">{errors.wilayaCode.message}</p>
        )}
      </div>

      <Controller
        name="commune"
        control={control}
        rules={{
          validate: (value) => {
            if (!currentWilaya) return 'يرجى اختيار الولاية أولاً.';
            if (!hasCompleteCommunes) {
              return 'قائمة البلديات لهذه الولاية غير مكتملة حالياً، ولا يمكن إكمال الطلب.';
            }
            return communeOptions.includes(value) || 'يرجى اختيار البلدية من القائمة.';
          },
        }}
        render={({ field }) => (
          <SearchableSelect
            label="البلدية"
            required
            placeholder={
              !currentWilaya
                ? 'اختر الولاية أولاً'
                : communeOptions.length
                  ? 'اختر البلدية'
                  : 'لا توجد قائمة بلديات معتمدة'
            }
            emptyMessage="لا توجد نتائج"
            searchPlaceholder="ابحث عن بلدية..."
            options={communeOptions}
            value={field.value}
            onChange={field.onChange}
            error={errors.commune?.message}
            disabled={!currentWilaya || communeOptions.length === 0}
          />
        )}
      />
      {currentWilaya && !hasCompleteCommunes && (
        <p role="status" className="-mt-4 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
          بيانات البلديات غير مكتملة لهذه الولاية. لا يمكن إرسال الطلب حتى تُراجع القائمة وتُعتمد.
        </p>
      )}

      {isHomeDelivery && (
        <Input
          label="العنوان"
          required
          placeholder="اسم الشارع، رقم المبنى، رقم الشقة..."
          error={errors.address?.message}
          {...register('address', {
            validate: (value) => {
              if (!isHomeDelivery) return true;
              if (!value || value.trim().length < 5) {
                return 'يرجى إدخال عنوان مفصل (5 أحرف على الأقل).';
              }
              return true;
            },
          })}
        />
      )}

      {/* Delivery method — selectable cards with live per-wilaya pricing */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#111827] dark:text-white">
          طريقة التوصيل <span className="font-normal text-[#6b7280] dark:text-white/60">(اختياري)</span>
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
                className={`relative flex flex-col gap-2 rounded-2xl border p-4 text-right transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0b0f] ${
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

                  {hasPrice && deliverySettings.showDeliveryPrice ? (
                    <span className={`shrink-0 text-sm font-bold ${isSelected ? 'text-[#2563eb]' : 'text-[#111827] dark:text-white'}`}>
                      {formatPrice(price)}
                    </span>
                  ) : hasPrice && deliverySettings.includeDeliveryInTotal ? (
                    <span className="shrink-0 text-xs font-semibold text-[#2563eb]">
                      التوصيل مشمول
                    </span>
                  ) : hasPrice ? (
                    <span className="shrink-0 text-xs font-medium text-[#6b7280] dark:text-white/50">
                      تُؤكد الأجرة لاحقاً
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs font-medium text-[#9ca3af] dark:text-white/40">
                      {currentWilaya ? 'غير متاح' : 'اختر الولاية'}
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
            يمكنك اختيار طريقة التوصيل الآن أو تركها دون تحديد. تُؤكَّد أجرة التوصيل قبل الإرسال.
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
          disabled={submitDisabled || !hasValidLocation}
          className="mt-2"
        >
          {submitLabel}
        </Button>
      )}
    </form>
  );
}

export default CheckoutForm;