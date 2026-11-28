// src/services/ordersService.js

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';

import { db } from '../firebase/firebase.js';

const ORDERS_COLLECTION = 'orders';

export async function getOrders() {
  const ordersQuery = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function getOrder(id) {
  const docRef = doc(db, ORDERS_COLLECTION, id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  return { id: docSnap.id, ...docSnap.data() };
}

/**
 * Creates a new order document. `address` is only attached for Home
 * Delivery orders. When no delivery method is selected, shipping remains
 * unpriced and the delivery fields are stored as null until confirmed.
 */
export async function createOrder({
  items,
  customerInfo,
  total,
  productSubtotal,
  displayedOrderTotal,
  customerPayableTotal,
  showDeliveryPrice,
  includeDeliveryInTotal,
  deliveryType,
  shippingFee,
  estimatedDeliveryDays,
  grandTotal,
  wilaya,
  wilayaCode,
  commune,
}) {
  const resolvedDeliveryType = deliveryType || customerInfo.deliveryType || null;

  const payload = {
    customerName: customerInfo.fullName,
    phone: customerInfo.phone,
    wilaya: wilaya ?? customerInfo.wilaya,
    wilayaCode: wilayaCode ?? customerInfo.wilayaCode ?? null,
    commune: commune ?? customerInfo.commune,
    items,
    total,
    productSubtotal: productSubtotal ?? total,
    displayedOrderTotal: displayedOrderTotal ?? grandTotal ?? total,
    customerPayableTotal: customerPayableTotal ?? null,
    showDeliveryPrice: showDeliveryPrice ?? true,
    includeDeliveryInTotal: includeDeliveryInTotal ?? true,
    deliveryType: resolvedDeliveryType,
    shippingFee: shippingFee ?? null,
    estimatedDeliveryDays: estimatedDeliveryDays ?? null,
    grandTotal: grandTotal ?? null,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  // Only attach a real address for Home Delivery orders.
  if (resolvedDeliveryType === 'home') {
    payload.address = customerInfo.address || '';
  }

  const docRef = await addDoc(collection(db, ORDERS_COLLECTION), payload);
  return { id: docRef.id, ...payload };
}

export async function updateOrderStatus(id, status) {
  const docRef = doc(db, ORDERS_COLLECTION, id);
  await updateDoc(docRef, { status });
  return getOrder(id);
}

export async function deleteOrder(id) {
  const docRef = doc(db, ORDERS_COLLECTION, id);
  await deleteDoc(docRef);
}

export default {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};