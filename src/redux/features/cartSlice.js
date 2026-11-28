// src/redux/features/cartSlice.js

import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'zw_cart';

function loadPersistedCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const initialState = {
  items: loadPersistedCart(), // { id, name, price, image, size, color, quantity }
};

const findLineItemIndex = (items, { id, size, color }) =>
  items.findIndex(
    (item) => item.id === id && item.size === size && item.color === color
  );

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const {
        id,
        name,
        price,
        image,
        size,
        color,
        quantity = 1,
        showDeliveryPrice = true,
        includeDeliveryInTotal = true,
      } = action.payload;

      const existingIndex = findLineItemIndex(state.items, { id, size, color });

      if (existingIndex !== -1) {
        state.items[existingIndex].quantity += quantity;
        state.items[existingIndex].showDeliveryPrice = showDeliveryPrice;
        state.items[existingIndex].includeDeliveryInTotal = includeDeliveryInTotal;
      } else {
        state.items.push({
          id,
          name,
          price,
          image,
          size,
          color,
          quantity,
          showDeliveryPrice,
          includeDeliveryInTotal,
        });
      }
    },
    removeFromCart: (state, action) => {
      const { id, size, color } = action.payload;
      state.items = state.items.filter(
        (item) => !(item.id === id && item.size === size && item.color === color)
      );
    },
    // Sets quantity directly. A value < 1 removes the line item entirely
    // instead of silently clamping to 1 — this was the root cause of the
    // "clicking minus at quantity 1 does nothing" bug: the previous
    // version used Math.max(1, quantity), which made reaching zero (and
    // therefore removal) impossible through this action.
    updateQuantity: (state, action) => {
      const { id, size, color, quantity } = action.payload;
      const index = findLineItemIndex(state.items, { id, size, color });
      if (index === -1) return;

      if (quantity < 1) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity = quantity;
      }
    },
    // Convenience actions so components never compute quantity math
    // themselves — every +/- control in the app dispatches one of these
    // directly, which is what guarantees the cart can't drift into an
    // inconsistent state between different parts of the UI.
    incrementQuantity: (state, action) => {
      const { id, size, color } = action.payload;
      const index = findLineItemIndex(state.items, { id, size, color });
      if (index !== -1) {
        state.items[index].quantity += 1;
      }
    },
    decrementQuantity: (state, action) => {
      const { id, size, color } = action.payload;
      const index = findLineItemIndex(state.items, { id, size, color });
      if (index === -1) return;

      if (state.items[index].quantity <= 1) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity -= 1;
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;

export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCartCount = (state) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export default cartSlice.reducer;