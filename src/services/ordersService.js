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
 * Creates a new order document. Note that `address` is only attached to
 * the payload for Home Delivery orders — Office Pickup orders have no
 * customer address by design, and this matches firestore.rules'
 * isValidNewOrder(), which only requires `address` when
 * deliveryType === 'home'. This also avoids ever sending
 * `address: undefined` to Firestore, which the SDK rejects client-side
 * regardless of security rules.
 */
export async function createOrder({
  items,
  customerInfo,
  total,
  deliveryType,
  shippingFee,
  estimatedDeliveryDays,
  grandTotal,
  wilaya,
  commune,
}) {
  const resolvedDeliveryType = deliveryType ?? customerInfo.deliveryType ?? 'home';

  const payload = {
    customerName: customerInfo.fullName,
    phone: customerInfo.phone,
    wilaya: wilaya ?? customerInfo.wilaya,
    commune: commune ?? customerInfo.commune,
    items,
    total: grandTotal ?? total,
    deliveryType: resolvedDeliveryType,
    shippingFee: shippingFee ?? 0,
    estimatedDeliveryDays: estimatedDeliveryDays ?? null,
    grandTotal: grandTotal ?? total,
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