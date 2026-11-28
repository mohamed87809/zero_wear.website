// src/components/product/ProductInfo.jsx

import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Star, Minus, Plus, Truck, RotateCcw } from 'lucide-react';

import Button from '../ui/Button.jsx';
import { addToCart } from '../../redux/features/cartSlice.js';
import {
  toggleWishlist,
  selectIsInWishlist,
} from '../../redux/features/wishlistSlice.js';
import { showToast } from '../../redux/features/uiSlice.js';
import { getColorHex } from '../../utils/colorMap.js';
import {
  buildMetaContentIds,
  buildMetaContents,
  trackMetaEvent,
} from '../../utils/metaPixel.js';

function formatPrice(value, currency = 'DZD') {
  return `${value.toLocaleString('en-US')} ${currency}`;
}

function ProductInfo({ product, onBuyNow, onSelectionChange }) {
  const dispatch = useDispatch();

  const isWishlisted = useSelector((state) =>
    selectIsInWishlist(state, product.id)
  );

  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0]);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name
  );
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock === 0;
  const isLowStock = !isOutOfStock && product.stock <= 10;
  const showStockInfo = product.showStock !== false;
  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.oldPrice - product.price) / product.oldPrice) * 100
      )
    : 0;

  const image = product.images?.[0] || '';
  const buildCartPayload = useCallback(() => ({
    id: product.id,
    name: product.name,
    price: product.price,
    image,
    size: selectedSize ?? 'One Size',
    color: selectedColor ?? 'Default',
    quantity,
  }), [product.id, product.name, product.price, image, selectedSize, selectedColor, quantity]);

  useEffect(() => {
    onSelectionChange?.(buildCartPayload());
  }, [buildCartPayload, onSelectionChange]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const item = buildCartPayload();
    dispatch(addToCart(item));
    trackMetaEvent('AddToCart', {
      content_ids: buildMetaContentIds([item]),
      content_type: 'product',
      content_name: item.name,
      contents: buildMetaContents([item]),
      value: item.price * item.quantity,
      currency: product.currency || 'DZD',
    });
    dispatch(showToast({ message: `${product.name} added to cart`, type: 'success' }));
  };

  const handleBuyNow = () => {
    if (isOutOfStock) {
      dispatch(showToast({ message: 'This product is out of stock', type: 'error' }));
      return;
    }
    if (
      (product.sizes?.length > 0 && !product.sizes.includes(selectedSize)) ||
      (product.colors?.length > 0 &&
        !product.colors.some((color) => color.name === selectedColor))
    ) {
      dispatch(showToast({ message: 'Please select a valid size and color', type: 'error' }));
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
      dispatch(showToast({ message: 'Please choose a valid quantity', type: 'error' }));
      return;
    }
    const item = buildCartPayload();
    onBuyNow?.(item);
    if (onBuyNow) {
      trackMetaEvent('InitiateCheckout', {
        content_ids: buildMetaContentIds([item]),
        content_type: 'product',
        contents: buildMetaContents([item]),
        value: item.price * item.quantity,
        currency: product.currency || 'DZD',
        num_items: item.quantity,
      });
    }
  };

  const handleToggleWishlist = () => {
    dispatch(
      toggleWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
      })
    );
  };

  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
      {/* Title + rating */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#2563eb]">
          {product.category}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-3xl">
          {product.name}
        </h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star size={15} className="fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-[#374151] dark:text-white/70">
              {product.rating}
            </span>
          </div>
          <span className="text-sm text-[#374151]/60 dark:text-white/50">
            ({product.reviewsCount} reviews)
          </span>
        </div>
      </div>

      {/* Price */}
      <div className="flex items-center gap-3">
        <span className="text-2xl font-bold text-[#111827] dark:text-white sm:text-3xl">
          {formatPrice(product.price, product.currency)}
        </span>
        {hasDiscount && (
          <>
            <span className="text-base text-[#374151]/50 line-through dark:text-white/40">
              {formatPrice(product.oldPrice, product.currency)}
            </span>
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
              -{discountPercent}%
            </span>
          </>
        )}
      </div>

      {product.description && (
        <p className="max-w-prose text-sm leading-6 text-[#4b5563] dark:text-white/70 sm:text-base">
          {product.description}
        </p>
      )}

      {/* Stock status */}
      {showStockInfo && (
        <>
          {isOutOfStock ? (
            <p className="text-sm font-semibold text-red-600">Out of Stock</p>
          ) : isLowStock ? (
            <p className="text-sm font-semibold text-[#2563eb]">
              Only {product.stock} left in stock
            </p>
          ) : null}
        </>
      )}

      {/* Size selector */}
      {product.sizes?.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#111827] dark:text-white">Size</span>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedSize === size
                    ? 'border-[#111827] bg-[#111827] text-white dark:border-white dark:bg-white dark:text-[#111827]'
                    : 'border-[#e5e7eb] text-[#374151] hover:border-[#111827] dark:border-white/10 dark:text-white/70'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color selector */}
      {product.colors?.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#111827] dark:text-white">
            Color — {selectedColor}
          </span>
          <div className="flex items-center gap-2">
            {product.colors.map((color) => {
              const hex = getColorHex(color.name);
              const isWhite = hex.toLowerCase() === '#ffffff';
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color.name)}
                  aria-label={color.name}
                  aria-pressed={selectedColor === color.name}
                  style={{ backgroundColor: hex }}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${
                    selectedColor === color.name
                      ? 'border-[#2563eb] ring-2 ring-[#2563eb]/30 ring-offset-2'
                      : isWhite
                      ? 'border-[#d1d5db]'
                      : 'border-[#e5e7eb]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity selector */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-[#111827] dark:text-white">Quantity</span>
        <div className="flex w-fit items-center gap-3 rounded-xl border border-[#e5e7eb] px-2 py-1.5 dark:border-white/10">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111827] transition-colors hover:bg-[#f9fafb] disabled:opacity-30 dark:text-white dark:hover:bg-white/10"
          >
            <Minus size={15} />
          </button>
          <span className="w-6 text-center text-sm font-semibold text-[#111827] dark:text-white">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
            disabled={isOutOfStock || quantity >= product.stock}
            aria-label="Increase quantity"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#111827] transition-colors hover:bg-[#f9fafb] disabled:opacity-30 dark:text-white dark:hover:bg-white/10"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button
          variant="primary"
          size="lg"
          color="blue"
          fullWidth
          disabled={isOutOfStock}
          onClick={handleBuyNow}
        >
          {isOutOfStock ? 'Sold Out' : 'Buy Now'}
        </Button>

        <Button
          variant="outline"
          size="lg"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          aria-label="Add to cart"
        >
          Add to Cart
        </Button>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl border border-[#e5e7eb] text-[#111827] transition-colors hover:bg-[#f9fafb] dark:border-white/10 dark:text-white dark:hover:bg-white/10"
        >
          <Heart size={20} className={isWishlisted ? 'fill-[#2563eb] text-[#2563eb]' : ''} />
        </button>
      </div>

      {/* Delivery info */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e5e7eb] p-4 dark:border-white/10">
        <div className="flex items-start gap-3">
          <Truck size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
          <div>
            <p className="text-sm font-semibold text-[#111827] dark:text-white">
              Estimated Delivery
            </p>
            <p className="text-xs text-[#374151] dark:text-white/60">
              {product.delivery?.estimate}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <RotateCcw size={18} className="mt-0.5 shrink-0 text-[#2563eb]" />
          <div>
            <p className="text-sm font-semibold text-[#111827] dark:text-white">
              Return Policy
            </p>
            <p className="text-xs text-[#374151] dark:text-white/60">
              {product.delivery?.returnPolicy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductInfo;