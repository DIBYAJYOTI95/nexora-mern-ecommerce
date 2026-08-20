import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchCartThunk = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/cart');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addToCartThunk = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const response = await api.post('/cart', { productId, quantity });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCartItemThunk = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/cart/${productId}`, { quantity });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartItemThunk = createAsyncThunk(
  'cart/removeCartItem',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cart/${productId}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const applyCouponThunk = createAsyncThunk(
  'cart/applyCoupon',
  async (code, { rejectWithValue }) => {
    try {
      const response = await api.post('/cart/apply-coupon', { code });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    summary: {
      subtotal: 0,
      discountAmount: 0,
      tax: 0,
      shippingFee: 0,
      grandTotal: 0
    },
    coupon: null,
    isDrawerOpen: false,
    loading: false,
    error: null
  },
  reducers: {
    toggleCartDrawer: (state, action) => {
      state.isDrawerOpen = action.payload !== undefined ? action.payload : !state.isDrawerOpen;
    },
    clearCartState: (state) => {
      state.items = [];
      state.summary = { subtotal: 0, discountAmount: 0, tax: 0, shippingFee: 0, grandTotal: 0 };
      state.coupon = null;
    }
  },
  extraReducers: (builder) => {
    const handleCartFulfilled = (state, action) => {
      state.loading = false;
      if (action.payload?.cart) {
        state.items = action.payload.cart.items || [];
        state.coupon = action.payload.cart.coupon || null;
      }
      if (action.payload?.summary) {
        state.summary = action.payload.summary;
      }
    };

    builder
      .addCase(fetchCartThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchCartThunk.fulfilled, handleCartFulfilled)
      .addCase(fetchCartThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        handleCartFulfilled(state, action);
        state.isDrawerOpen = true; // Auto open cart drawer when item added
      })
      .addCase(updateCartItemThunk.fulfilled, handleCartFulfilled)
      .addCase(removeCartItemThunk.fulfilled, handleCartFulfilled)
      .addCase(applyCouponThunk.fulfilled, handleCartFulfilled);
  }
});

export const { toggleCartDrawer, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
