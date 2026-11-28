// src/pages/ProductDetails.jsx

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';

import ProductGallery from '../components/product/ProductGallery.jsx';
import ProductInfo from '../components/product/ProductInfo.jsx';
import ProductTabs from '../components/product/ProductTabs.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import CheckoutForm from '../components/checkout/CheckoutForm.jsx';
import OrderSummary from '../components/checkout/OrderSummary.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Loading from '../components/ui/Loading.jsx';
import { usePlaceOrder } from '../hooks/usePlaceOrder.js';
import { calculateShipping } from '../utils/shippingHelpers.js';
import { trackMetaEvent } from '../utils/metaPixel.js';

import {
  selectAllProducts,
  selectProductsStatus,
} from '../redux/features/productsSlice.js';
import {
  getProductById,
  getRelatedProducts,
} from '../utils/productHelpers.js';

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const products = useSelector(selectAllProducts);
  const status = useSelector(selectProductsStatus);
  const checkoutRef = useRef(null);
  const [buyNowState, setBuyNowState] = useState({ productId: null, item: null });
  const [deliveryState, setDeliveryState] = useState({
    productId: null,
    info: {
      wilaya: '',
      wilayaCode: '',
      commune: '',
      deliveryType: '',
      isLocationValid: false,
    },
  });
  const { placeOrderNow, isPlacing, error } = usePlaceOrder();
  const viewedProductId = useRef(null);

  const product = getProductById(products, id);
  const buyNowItem = buyNowState.productId === id ? buyNowState.item : null;
  const deliveryInfo = deliveryState.productId === id
    ? deliveryState.info
    : {
        wilaya: '',
        wilayaCode: '',
        commune: '',
        deliveryType: '',
        isLocationValid: false,
      };

  useEffect(() => {
    if (!product || viewedProductId.current === product.id) return;
    viewedProductId.current = product.id;
    trackMetaEvent('ViewContent', {
      content_ids: [String(product.id)],
      content_type: 'product',
      content_name: product.name,
      value: product.price,
      currency: product.currency || 'DZD',
    });
  }, [product]);

  const handleBuyNow = useCallback((item) => {
    setBuyNowState({ productId: id, item });
    requestAnimationFrame(() => {
      checkoutRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [id]);

  const handleSelectionChange = useCallback((item) => {
    setBuyNowState((current) =>
      current.productId === id && current.item
        ? { ...current, item }
        : current
    );
  }, [id]);

  const handleDeliveryChange = useCallback(
    (info) => setDeliveryState({ productId: id, info }),
    [id]
  );
  const shippingInfo = calculateShipping(deliveryInfo.wilaya, deliveryInfo.deliveryType);
  const hasValidBuyNowItem = Boolean(
    buyNowItem &&
    Number.isInteger(buyNowItem.quantity) &&
    buyNowItem.quantity > 0 &&
    buyNowItem.quantity <= product?.stock &&
    Number.isFinite(buyNowItem.price) &&
    buyNowItem.price > 0
  );

  const handleValidSubmit = async (customerInfo) => {
    if (!hasValidBuyNowItem) return;
    const result = await placeOrderNow(customerInfo, [buyNowItem]);
    if (result.success) navigate('/order-success');
  };

  // Products load asynchronously from Firestore now, so a missing product
  // could simply mean the fetch hasn't resolved yet — show a loading state
  // instead of a false "not found" while the initial fetch is in flight.
  if (status === 'loading' && !product) {
    return <Loading label="Loading product..." fullScreen />;
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-[#111827]">
          Product Not Found
        </h1>
        <p className="max-w-sm text-sm text-[#374151]">
          The product you're looking for doesn't exist or may have been
          removed.
        </p>
        <Link to="/products">
          <Button variant="primary">Back to Shop</Button>
        </Link>
      </div>
    );
  }

  const relatedProducts = getRelatedProducts(products, product.id, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} productName={product.name} />
        <ProductInfo
          key={product.id}
          product={product}
          onBuyNow={handleBuyNow}
          onSelectionChange={handleSelectionChange}
        />
      </div>

      <section
        id="order-form"
        ref={checkoutRef}
        lang="ar"
        dir="rtl"
        className="mt-14 scroll-mt-24 border-t border-[#e5e7eb] pt-10 text-right dark:border-white/10 sm:mt-16 sm:pt-12"
        aria-labelledby="product-checkout-title"
      >
        <div className="mb-7">
          <h2
            id="product-checkout-title"
            className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-3xl"
          >
            اطلب هذا المنتج
          </h2>
          <p className="mt-2 text-sm text-[#374151] dark:text-white/60">
            أدخل بيانات التوصيل لإرسال طلبك.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-12">
          <div className="lg:col-span-2">
            <CheckoutForm
              key={id}
              onValidSubmit={handleValidSubmit}
              onDeliveryChange={handleDeliveryChange}
              isSubmittingOrder={isPlacing}
              submitLabel="تأكيد الطلب"
              items={buyNowItem ? [buyNowItem] : []}
              submitDisabled={
                !hasValidBuyNowItem ||
                isPlacing ||
                !deliveryInfo.isLocationValid ||
                Boolean(deliveryInfo.deliveryType && !shippingInfo)
              }
            />
          </div>

          <div>
            {buyNowItem ? (
              <OrderSummary
                shippingInfo={shippingInfo}
                deliveryType={deliveryInfo.deliveryType}
                items={[buyNowItem]}
                subtotal={buyNowItem.price * buyNowItem.quantity}
              />
            ) : (
              <Card
                padding="lg"
                hoverEffect={false}
                className="text-sm leading-relaxed text-[#374151] dark:text-white/60"
              >
                اختر المقاس واللون والكمية أعلاه، ثم اضغط{' '}
                <strong className="text-[#111827] dark:text-white">اشترِ الآن</strong>{' '}
                لإعداد ملخص الطلب.
              </Card>
            )}
          </div>
        </div>
      </section>

      <div className="mt-14 sm:mt-16 lg:mt-20">
        <ProductTabs product={product} />
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16 sm:mt-20 lg:mt-24">
          <h2 className="mb-8 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
            {relatedProducts.map((relatedProduct, index) => (
              <motion.div
                key={relatedProduct.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <ProductCard product={relatedProduct} />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetails;