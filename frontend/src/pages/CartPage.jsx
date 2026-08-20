import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, Tag, ShieldCheck, ArrowLeft } from 'lucide-react';
import {
  updateCartItemThunk,
  removeCartItemThunk,
  applyCouponThunk
} from '../store/cartSlice';
import { showToast } from '../store/toastSlice';

export default function CartPage() {
  const [couponInput, setCouponInput] = useState('');
  const { items, summary, coupon } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      await dispatch(applyCouponThunk(couponInput)).unwrap();
      dispatch(showToast({ type: 'success', message: 'Coupon applied successfully!' }));
      setCouponInput('');
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err || 'Invalid coupon code' }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Your Shopping Cart</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            {items?.length || 0} items currently in cart
          </p>
        </div>
        <Link
          to="/products"
          className="text-xs font-bold text-brand-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>

      {items?.length === 0 ? (
        <div className="glass-panel rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">Your Cart is Currently Empty</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Discover our next-generation technology catalog and elevate your setup.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg transition-colors"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Item List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const prod = item.product || {};
              return (
                <div
                  key={item._id || prod._id}
                  className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-800"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={prod.images?.[0]}
                      alt={prod.name}
                      className="w-20 h-20 rounded-xl object-cover bg-slate-900 border border-slate-800 shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-brand-400 font-mono">
                        {prod.brand}
                      </span>
                      <Link
                        to={`/products/${prod.slug || prod._id}`}
                        className="text-sm font-bold text-white hover:text-cyan-300 transition-colors line-clamp-1"
                      >
                        {prod.name}
                      </Link>
                      <div className="text-sm font-extrabold text-white">
                        ₹{item.price?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                    <div className="flex items-center border border-slate-700 rounded-xl bg-slate-900 p-1">
                      <button
                        onClick={() =>
                          item.quantity > 1 &&
                          dispatch(updateCartItemThunk({ productId: prod._id, quantity: item.quantity - 1 }))
                        }
                        className="w-7 h-7 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-sm font-bold"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-white text-xs">{item.quantity}</span>
                      <button
                        onClick={() =>
                          dispatch(updateCartItemThunk({ productId: prod._id, quantity: item.quantity + 1 }))
                        }
                        className="w-7 h-7 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-sm font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-cyan-400">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>

                    <button
                      onClick={() => dispatch(removeCartItemThunk(prod._id))}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-slate-800 space-y-6">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-4">
              Order Summary
            </h3>

            {/* Coupon form */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon Code"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white uppercase focus:border-brand-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Apply
              </button>
            </form>

            {coupon && (
              <div className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 flex justify-between">
                <span>Coupon ({coupon.code})</span>
                <span>-₹{summary.discountAmount?.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-white">
                  ₹{summary.subtotal?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span className="font-semibold text-white">
                  ₹{summary.tax?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-emerald-400 font-bold">
                  {summary.shippingFee === 0 ? 'FREE' : `₹${summary.shippingFee}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-black text-white pt-4 border-t border-slate-800">
                <span>Total Amount</span>
                <span className="text-cyan-400">
                  ₹{summary.grandTotal?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
