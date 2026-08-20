import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Heart, Check, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartThunk } from '../store/cartSlice';
import { toggleWishlistThunk } from '../store/wishlistSlice';
import { showToast } from '../store/toastSlice';
import Rating from './Rating';
import { useNavigate } from 'react-router-dom';

export default function QuickViewModal({ product, onClose }) {
  const [selectedImage, setSelectedImage] = useState(product?.images?.[0] || '');
  const [quantity, setQuantity] = useState(1);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isWishlisted = wishlistItems.some((item) => (item._id || item) === product?._id);

  if (!product) return null;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to add items to your cart' }));
      navigate('/login');
      return;
    }
    await dispatch(addToCartThunk({ productId: product._id, quantity }));
    dispatch(showToast({ type: 'success', message: `Added ${product.name} to your cart!` }));
    onClose();
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to save to wishlist' }));
      return;
    }
    await dispatch(toggleWishlistThunk(product._id));
    dispatch(
      showToast({
        type: 'success',
        message: isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'
      })
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-panel rounded-2xl p-6 shadow-2xl border border-white/10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                <img
                  src={selectedImage || product.images?.[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.discount > 0 && (
                  <span className="absolute top-3 left-3 px-3 py-1 text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full shadow-lg">
                    {product.discount}% OFF
                  </span>
                )}
              </div>

              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImage === img ? 'border-brand-500 scale-105' : 'border-slate-800 opacity-60'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold tracking-widest text-brand-400">
                    {product.brand} • {product.categoryName}
                  </span>
                  <Rating value={product.rating} count={product.reviewCount} />
                </div>

                <h2 className="text-2xl font-bold text-white leading-snug">{product.name}</h2>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-white">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-lg text-slate-500 line-through">
                      ₹{product.originalPrice?.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">{product.description}</p>
              </div>

              {/* Specifications */}
              {product.specifications?.length > 0 && (
                <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Key Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {product.specifications.slice(0, 4).map((spec, i) => (
                      <div key={i} className="flex flex-col">
                        <span className="text-slate-400">{spec.key}</span>
                        <span className="font-medium text-slate-200">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="flex items-center gap-2 text-xs">
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units available)
                  </span>
                ) : (
                  <span className="text-rose-400 font-semibold bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-700 rounded-xl bg-slate-900/80 p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold text-white text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-8 h-8 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </button>

                  <button
                    onClick={handleToggleWishlist}
                    className={`p-3 rounded-xl border transition-all ${
                      isWishlisted
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                        : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:text-rose-400 hover:border-rose-500/30'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-400' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    navigate(`/products/${product.slug || product._id}`);
                  }}
                  className="w-full text-center text-xs font-semibold text-slate-400 hover:text-brand-400 transition-colors flex items-center justify-center gap-1 pt-1"
                >
                  View Full Product Details & Reviews <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
