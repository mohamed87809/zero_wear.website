// src/redux/store.js

import { configureStore } from '@reduxjs/toolkit';

import productsReducer from './features/productsSlice.js';
import cartReducer from './features/cartSlice.js';
import wishlistReducer from './features/wishlistSlice.js';
import uiReducer from './features/uiSlice.js';
import ordersReducer from './features/ordersSlice.js';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    ui: uiReducer,
    orders: ordersReducer,
  },
});

// Lightweight persistence for cart + wishlist (both are client-side
// conveniences; products/orders are backed by Firestore, and admin auth
// is intentionally not persisted this way).
let previousCart = store.getState().cart.items;
let previousWishlist = store.getState().wishlist.items;

store.subscribe(() => {
  const state = store.getState();

  if (state.cart.items !== previousCart) {
    previousCart = state.cart.items;
    localStorage.setItem('zw_cart', JSON.stringify(state.cart.items));
  }

  if (state.wishlist.items !== previousWishlist) {
    previousWishlist = state.wishlist.items;
    localStorage.setItem('zw_wishlist', JSON.stringify(state.wishlist.items));
  }
});