import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartThunk } from '../store/cartSlice';
import { toggleWishlistThunk } from '../store/wishlistSlice';
import { showToast } from '../store/toastSlice';
import Rating from './Rating';
import QuickViewModal from './QuickViewModal';

export default function ProductCard({ product }) {
  const [showQuickView, setShowQuickView] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const isWishlisted = wishlistItems.some((item) => (item._id || item) === product._id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to add items to your cart' }));
      navigate('/login');
      return;
    }

    setIsAdding(true);
    try {
      await dispatch(addToCartThunk({ productId: product._id, quantity: 1 }));
      dispatch(showToast({ type: 'success', message: `${product.name} added to cart!` }));
    } finally {
      setTimeout(() => setIsAdding(false), 500);
    }
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to save to wishlist' }));
      return;
    }

    await dispatch(toggleWishlistThunk(product._id));
    dispatch(
      showToast({
        type: 'success',
        message: isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
      })
    );
  };

  return (
    <>
      <div className="group relative glass-card rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-500/40 hover:shadow-glow-indigo overflow-hidden">
        {/* Top Badges & Actions */}
        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 mb-4 border border-slate-800/80">
          <img
            src={product.images?.[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {product.discount > 0 && (
              <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-md shadow-md">
                {product.discount}% OFF
              </span>
            )}
            {product.flashDeal && (
              <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-rose-500 text-white rounded-md shadow-md">
                FLASH DEAL
              </span>
            )}
          </div>

          {/* Quick Actions overlay */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-2 z-10">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-full backdrop-blur-md transition-all ${
                isWishlisted
                  ? 'bg-rose-500/90 text-white shadow-lg shadow-rose-500/40'
                  : 'bg-slate-950/60 text-slate-300 hover:bg-slate-900 hover:text-rose-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                setShowQuickView(true);
              }}
              className="p-2 rounded-full bg-slate-950/60 backdrop-blur-md text-slate-300 hover:bg-slate-900 hover:text-cyan-400 transition-all opacity-0 group-hover:opacity-100"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span className="font-semibold text-brand-400 uppercase tracking-wider text-[11px]">
                {product.brand}
              </span>
              <Rating value={product.rating} count={product.reviewCount} showLabel={false} />
            </div>

            <Link
              to={`/products/${product.slug || product._id}`}
              className="font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-2 text-sm leading-snug"
            >
              {product.name}
            </Link>
          </div>

          {/* Price & Cart button */}
          <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
            <div>
              <div className="text-base font-extrabold text-white">
                ₹{product.price?.toLocaleString('en-IN')}
              </div>
              {product.originalPrice > product.price && (
                <div className="text-xs text-slate-500 line-through">
                  ₹{product.originalPrice?.toLocaleString('en-IN')}
                </div>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`p-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 ${
                isAdding
                  ? 'bg-emerald-500 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
              } disabled:opacity-50`}
            >
              {isAdding ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {showQuickView && <QuickViewModal product={product} onClose={() => setShowQuickView(false)} />}
    </>
  );
}
