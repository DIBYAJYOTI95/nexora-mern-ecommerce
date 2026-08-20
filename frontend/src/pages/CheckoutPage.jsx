import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  MapPin,
  Truck,
  ArrowRight,
  Lock,
  Zap
} from 'lucide-react';
import api from '../api/axios';
import { clearCartState } from '../store/cartSlice';
import { showToast } from '../store/toastSlice';

export default function CheckoutPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  // Address State
  const [address, setAddress] = useState({
    fullName: 'Alex Mercer',
    phone: '+91 9988776655',
    street: 'Flat 402, Apex Heights',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India'
  });

  // Payment Method State
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');

  const { items, summary } = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (items?.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Your Cart is Empty</h2>
        <button
          onClick={() => navigate('/products')}
          className="px-6 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      // 1. Verify Payment Intent on backend
      const intentRes = await api.post('/payments/create-intent', {
        amount: summary.grandTotal
      });

      const verifyRes = await api.post('/payments/verify', {
        paymentIntentId: intentRes.data.paymentIntentId,
        status: 'succeeded'
      });

      // 2. Create Order
      const orderItems = items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images[0],
        price: item.price,
        quantity: item.quantity
      }));

      const orderRes = await api.post('/orders', {
        items: orderItems,
        shippingAddress: address,
        paymentInfo: {
          id: verifyRes.data.paymentId,
          status: 'Paid',
          method: 'Stripe Test Card'
        },
        subtotal: summary.subtotal,
        discount: summary.discountAmount,
        tax: summary.tax,
        shippingFee: summary.shippingFee,
        totalAmount: summary.grandTotal
      });

      // 3. Clear Cart & Toast
      dispatch(clearCartState());
      dispatch(
        showToast({
          type: 'success',
          message: `Order #${orderRes.data.orderId} placed successfully!`
        })
      );

      navigate(`/orders/${orderRes.data._id}`);
    } catch (err) {
      dispatch(
        showToast({
          type: 'error',
          message: err.message || 'Failed to complete payment and place order.'
        })
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Wizard Step Indicator */}
      <div className="flex items-center justify-between max-w-2xl mx-auto pb-6 border-b border-slate-900">
        {[
          { step: 1, label: 'Address', icon: MapPin },
          { step: 2, label: 'Shipping', icon: Truck },
          { step: 3, label: 'Payment', icon: CreditCard },
          { step: 4, label: 'Confirmation', icon: CheckCircle2 }
        ].map((s) => {
          const Icon = s.icon;
          const isDone = activeStep > s.step;
          const isCurrent = activeStep === s.step;
          return (
            <div key={s.step} className="flex items-center gap-2">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                  isCurrent
                    ? 'bg-brand-600 text-white shadow-glow-indigo'
                    : isDone
                    ? 'bg-cyan-500 text-slate-950 font-black'
                    : 'bg-slate-900 border border-slate-800 text-slate-500'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-5 h-5" /> : s.step}
              </div>
              <span
                className={`text-xs font-bold hidden sm:inline ${
                  isCurrent ? 'text-white' : 'text-slate-500'
                }`}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Step Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Address */}
          {activeStep === 1 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-400" /> 1. Delivery Address
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Full Name</label>
                  <input
                    type="text"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Phone Number</label>
                  <input
                    type="text"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Street Address</label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">City</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Postal Code</label>
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={() => setActiveStep(2)}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-2"
              >
                Continue to Delivery Method <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: Shipping */}
          {activeStep === 2 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyan-400" /> 2. Shipping & Delivery
              </h3>

              <div className="p-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex justify-between items-center">
                <div>
                  <div className="text-sm font-bold text-white">NEXORA Express Air Shipping</div>
                  <div className="text-xs text-slate-400">Delivered within 2-3 Business Days with live tracking</div>
                </div>
                <span className="text-xs font-black text-cyan-400">
                  {summary.shippingFee === 0 ? 'FREE' : `₹${summary.shippingFee}`}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setActiveStep(1)}
                  className="px-5 py-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold"
                >
                  Back
                </button>
                <button
                  onClick={() => setActiveStep(3)}
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  Continue to Payment Gateway <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {activeStep === 3 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
              <h3 className="text-lg font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" /> 3. Secure Stripe Payment Simulator
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> 256-Bit SSL Encrypted
                </span>
              </h3>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div>
                  <label className="text-xs text-slate-400 font-semibold mb-1 block">Test Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold mb-1 block">Expiry Date</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold mb-1 block">CVC / CVV</label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setActiveStep(2)}
                  className="px-5 py-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold"
                >
                  Back
                </button>
                <button
                  onClick={() => setActiveStep(4)}
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  Review Final Order <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Final Confirmation */}
          {activeStep === 4 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-cyan-400" /> 4. Review & Confirm Order
              </h3>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <div className="font-bold text-white">Shipping To:</div>
                <div className="text-slate-300">
                  {address.fullName} ({address.phone})
                </div>
                <div className="text-slate-400">
                  {address.street}, {address.city}, {address.state} - {address.postalCode}
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-black text-base shadow-glow-indigo hover:shadow-indigo-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  'Verifying Payment Signature & Creating Order...'
                ) : (
                  <>
                    <Zap className="w-5 h-5" /> Pay ₹{summary.grandTotal?.toLocaleString('en-IN')} & Place Order
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Items in Checkout</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.product._id} className="flex gap-3 text-xs">
                <img
                  src={item.product.images?.[0]}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover bg-slate-900 border border-slate-800"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white truncate">{item.product.name}</div>
                  <div className="text-slate-400">
                    {item.quantity} x ₹{item.price?.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 text-xs space-y-2">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="text-white">₹{summary.subtotal?.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tax (GST)</span>
              <span className="text-white">₹{summary.tax?.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Shipping</span>
              <span className="text-emerald-400 font-bold">
                {summary.shippingFee === 0 ? 'FREE' : `₹${summary.shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
              <span>Grand Total</span>
              <span className="text-cyan-400">₹{summary.grandTotal?.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
