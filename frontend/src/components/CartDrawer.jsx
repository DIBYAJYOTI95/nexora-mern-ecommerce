import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight, Tag, ShieldCheck } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import {
  toggleCartDrawer,
  updateCartItemThunk,
  removeCartItemThunk,
  applyCouponThunk
} from '../store/cartSlice';
import { showToast } from '../store/toastSlice';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer() {
  const [couponCode, setCouponCode] = useState('');
  const { isDrawerOpen, items, summary, coupon, loading } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    try {
      await dispatch(applyCouponThunk(couponCode)).unwrap();
      dispatch(showToast({ type: 'success', message: 'Coupon applied successfully!' }));
      setCouponCode('');
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err || 'Failed to apply coupon' }));
    }
  };

  const handleCheckout = () => {
    dispatch(toggleCartDrawer(false));
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={() => dispatch(toggleCartDrawer(false))} />

        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute inset-y-0 right-0 max-w-md w-full glass-panel shadow-2xl flex flex-col justify-between border-l border-white/10"
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <ShoppingBag className="w-5 h-5 text-brand-400" />
              Shopping Cart ({items?.length || 0})
            </div>
            <button
              onClick={() => dispatch(toggleCartDrawer(false))}
              className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body - Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items?.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-white">Your cart is empty</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Explore our modern tech catalog and add your favorite products to the cart.
                </p>
                <button
                  onClick={() => {
                    dispatch(toggleCartDrawer(false));
                    navigate('/products');
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              items.map((item) => {
                const prod = item.product || {};
                return (
                  <div
                    key={item._id || prod._id}
                    className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3.5 items-center"
                  >
                    <img
                      src={prod.images?.[0]}
                      alt={prod.name}
                      className="w-16 h-16 rounded-lg object-cover bg-slate-950 border border-slate-800 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <h5 className="text-xs font-semibold text-white truncate">{prod.name}</h5>
                      <div className="text-xs font-bold text-brand-400">
                        ₹{item.price?.toLocaleString('en-IN')}
                      </div>

                      {/* Quantity buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex items-center border border-slate-800 rounded-lg bg-slate-950">
                          <button
                            onClick={() =>
                              item.quantity > 1 &&
                              dispatch(updateCartItemThunk({ productId: prod._id, quantity: item.quantity - 1 }))
                            }
                            className="px-2 py-0.5 text-slate-400 hover:text-white text-xs"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-bold text-white">{item.quantity}</span>
                          <button
                            onClick={() =>
                              dispatch(updateCartItemThunk({ productId: prod._id, quantity: item.quantity + 1 }))
                            }
                            className="px-2 py-0.5 text-slate-400 hover:text-white text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => dispatch(removeCartItemThunk(prod._id))}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer - Coupon & Total */}
          {items?.length > 0 && (
            <div className="p-5 border-t border-slate-800 bg-slate-950/80 space-y-4">
              {/* Coupon input */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. NEXORA10)"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white uppercase placeholder:normal-case focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Apply
                </button>
              </form>

              {coupon && (
                <div className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20 flex justify-between">
                  <span>Coupon Applied: {coupon.code}</span>
                  <span>-₹{summary.discountAmount?.toLocaleString('en-IN')}</span>
                </div>
              )}

              {/* Summary calculation */}
              <div className="space-y-1.5 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-200">₹{summary.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (18% GST)</span>
                  <span className="text-slate-200">₹{summary.tax?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="text-emerald-400 font-semibold">
                    {summary.shippingFee === 0 ? 'FREE' : `₹${summary.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-slate-800">
                  <span>Grand Total</span>
                  <span className="text-cyan-400">₹{summary.grandTotal?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout Action */}
              <button
                onClick={handleCheckout}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
