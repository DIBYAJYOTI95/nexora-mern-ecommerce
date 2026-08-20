import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { fetchWishlistThunk } from '../store/wishlistSlice';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { items, loading } = useSelector((state) => state.wishlist);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const dispatch = useDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlistThunk());
    }
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Wishlist Locked</h2>
        <p className="text-xs text-slate-400">Please log in to view your saved products.</p>
        <Link
          to="/login"
          className="inline-block px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl"
        >
          Log In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-900">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" /> Saved Wishlist Items
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          {items?.length || 0} items saved for future purchase
        </p>
      </div>

      {items?.length === 0 ? (
        <div className="glass-panel rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-rose-400">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">Your Wishlist is Empty</h3>
          <p className="text-xs text-slate-400">
            Browse products and click the heart icon to save items to your wishlist.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-lg"
          >
            Explore Tech Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((prod) => (
            <ProductCard key={prod._id || prod} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
}
