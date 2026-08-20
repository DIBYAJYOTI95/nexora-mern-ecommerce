import React, { useState, useEffect } from 'react';
import { ShoppingBag, Eye, RefreshCw, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/toastSlice';
import OrderTimeline from '../components/OrderTimeline';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const dispatch = useDispatch();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/admin/all');
      setOrders(res.data?.orders || []);
    } catch (err) {
      console.error('Fetch admin orders error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      dispatch(showToast({ type: 'success', message: `Order updated to ${newStatus}` }));
      fetchOrders();
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(res.data);
      }
    } catch (err) {
      dispatch(
        showToast({
          type: 'error',
          message: err.message || 'Invalid state transition for this order.'
        })
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-900">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-brand-400" /> Admin Order Status Management
        </h1>
        <p className="text-xs text-slate-400 font-mono">Enforced Order State Machine transitions</p>
      </div>

      <div className="glass-panel rounded-3xl p-6 border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">State Transition</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-4 font-bold text-white font-mono">{ord.orderId}</td>
                  <td className="py-3 px-4 font-medium text-slate-200">
                    {ord.user?.name || ord.shippingAddress?.fullName}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-400">₹{ord.totalAmount?.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {ord.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={ord.status}
                      onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                      className="px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="p-2 text-slate-400 hover:text-cyan-300"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Order Details #{selectedOrder.orderId}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <OrderTimeline status={selectedOrder.status} history={selectedOrder.statusHistory} />

            <div className="text-xs space-y-2 text-slate-300 pt-2">
              <div className="font-bold text-white">Shipping Address:</div>
              <div>
                {selectedOrder.shippingAddress?.fullName} • {selectedOrder.shippingAddress?.phone}
              </div>
              <div className="text-slate-400">
                {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
