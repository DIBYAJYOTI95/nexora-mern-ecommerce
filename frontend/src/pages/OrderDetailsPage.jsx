import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, XCircle, RotateCcw, X, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import OrderTimeline from '../components/OrderTimeline';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/toastSlice';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Return Modal State
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('Defective / Damaged Item');
  const [returnComments, setReturnComments] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const dispatch = useDispatch();

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data);
      } catch (err) {
        console.error('Fetch order details error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const res = await api.put(`/orders/${id}/cancel`);
      setOrder(res.data);
      dispatch(showToast({ type: 'success', message: 'Order cancelled successfully. Inventory restored.' }));
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Cannot cancel order.' }));
    }
  };

  const handleRequestReturn = async (e) => {
    e.preventDefault();
    setSubmittingReturn(true);
    try {
      const res = await api.put(`/orders/${id}/return`, {
        reason: returnReason,
        comments: returnComments
      });
      setOrder(res.data);
      setShowReturnModal(false);
      dispatch(showToast({ type: 'success', message: 'Return request submitted successfully!' }));
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to submit return request.' }));
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400 font-mono">Loading Receipt...</div>;
  }

  if (!order) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-white font-bold">Order Not Found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/orders" className="text-xs text-brand-400 font-bold hover:underline flex items-center gap-1">
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      <div className="glass-panel rounded-3xl p-8 border border-slate-800 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs uppercase font-mono tracking-widest text-brand-400">Tax Invoice & Order Receipt</span>
            <h1 className="text-2xl font-extrabold text-white mt-1">Order #{order.orderId}</h1>
            <div className="text-xs text-slate-400 font-mono">
              Date: {new Date(order.createdAt).toLocaleString('en-IN')}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {['Processing', 'Confirmed', 'Packed'].includes(order.status) && (
              <button
                onClick={handleCancelOrder}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Cancel Order
              </button>
            )}

            {order.status === 'Delivered' && (
              <button
                onClick={() => setShowReturnModal(true)}
                className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 text-amber-400" /> Return / Refund Items
              </button>
            )}
          </div>
        </div>

        {/* Timeline */}
        <OrderTimeline status={order.status} history={order.statusHistory} />

        {/* Return Information Banner if active */}
        {order.returnInfo?.reason && (
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 space-y-1.5 text-xs">
            <div className="font-bold text-amber-300 flex items-center gap-2">
              <RotateCcw className="w-4 h-4" /> Return Request Details
            </div>
            <div className="text-slate-300"><span className="text-slate-400 font-medium">Reason:</span> {order.returnInfo.reason}</div>
            {order.returnInfo.comments && (
              <div className="text-slate-400"><span className="text-slate-500 font-medium">Notes:</span> {order.returnInfo.comments}</div>
            )}
            <div className="text-slate-400 font-mono pt-1"><span className="text-slate-500">Refund Status:</span> <span className="font-bold text-cyan-400 uppercase">{order.returnInfo.refundStatus}</span></div>
          </div>
        )}

        {/* Items */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Ordered Items</h3>
          <div className="divide-y divide-slate-800/80">
            {order.items?.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <img src={item.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-slate-900 border border-slate-800" />
                  <div>
                    <div className="font-bold text-white">{item.name}</div>
                    <div className="text-slate-400">Qty: {item.quantity}</div>
                  </div>
                </div>
                <div className="font-extrabold text-white">₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Address & Payment summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800 text-xs">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
            <h4 className="font-bold text-white mb-2 uppercase tracking-wider text-[11px]">Delivery Address</h4>
            <p className="text-slate-200 font-semibold">{order.shippingAddress?.fullName}</p>
            <p className="text-slate-400">{order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
            <p className="text-slate-400">{order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
            <p className="text-slate-400">Phone: {order.shippingAddress?.phone}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-1">
            <h4 className="font-bold text-white mb-2 uppercase tracking-wider text-[11px]">Payment Summary</h4>
            <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>₹{order.subtotal?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-slate-400"><span>Discount</span><span>-₹{order.discount?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-slate-400"><span>GST Tax</span><span>₹{order.tax?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between font-extrabold text-white pt-2 border-t border-slate-800 text-sm">
              <span>Total Paid</span><span className="text-cyan-400">₹{order.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Return Request Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg glass-panel rounded-3xl p-6 border border-white/10 space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-amber-400" /> Return Order #{order.orderId}
              </h3>
              <button onClick={() => setShowReturnModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRequestReturn} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-semibold mb-1.5 block">Select Reason for Return</label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                >
                  <option value="Defective / Damaged Item">Defective / Damaged Item</option>
                  <option value="Wrong Item Received">Wrong Item Received</option>
                  <option value="Product Quality Not as Expected">Product Quality Not as Expected</option>
                  <option value="Size / Fit Issue">Size / Fit Issue</option>
                  <option value="Item No Longer Needed">Item No Longer Needed</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1.5 block">Additional Comments (Optional)</label>
                <textarea
                  rows="3"
                  value={returnComments}
                  onChange={(e) => setReturnComments(e.target.value)}
                  placeholder="Describe the issue or reason for return..."
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]">
                Upon return approval by NEXORA, stock is automatically restored and full refund is processed.
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReturnModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl disabled:opacity-50"
                >
                  {submittingReturn ? 'Submitting...' : 'Submit Return Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
