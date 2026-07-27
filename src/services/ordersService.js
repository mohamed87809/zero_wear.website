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
 * Creates a new order document. Accepts the base fields plus the
 * delivery/shipping fields introduced by the Yalidine shipping feature:
 * deliveryType, shippingFee, estimatedDeliveryDays, grandTotal, wilaya,
 * commune. `total` is kept for backward compatibility with the Admin
 * Dashboard's revenue calculations — it's set equal to grandTotal.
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
  const payload = {
    customerName: customerInfo.fullName,
    phone: customerInfo.phone,
    wilaya: wilaya ?? customerInfo.wilaya,
    commune: commune ?? customerInfo.commune,
    address: customerInfo.address,
    items,
    total: grandTotal ?? total,
    deliveryType: deliveryType ?? customerInfo.deliveryType ?? 'home',
    shippingFee: shippingFee ?? 0,
    estimatedDeliveryDays: estimatedDeliveryDays ?? null,
    grandTotal: grandTotal ?? total,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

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