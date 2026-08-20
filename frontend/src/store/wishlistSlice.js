import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchWishlistThunk = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/wishlist');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleWishlistThunk = createAsyncThunk(
  'wishlist/toggleWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.post('/wishlist/toggle', { productId });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlistThunk.fulfilled, (state, action) => {
        state.items = action.payload || [];
      })
      .addCase(toggleWishlistThunk.fulfilled, (state, action) => {
        const { added, productId } = action.payload;
        if (!added) {
          state.items = state.items.filter((item) => (item._id || item) !== productId);
        }
      });
  }
});

export default wishlistSlice.reducer;
