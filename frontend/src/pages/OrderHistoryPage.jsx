import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ChevronRight, Clock, PackageCheck, Eye } from 'lucide-react';
import api from '../api/axios';
import OrderTimeline from '../components/OrderTimeline';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await api.get('/orders');
        setOrders(res.data || []);
      } catch (err) {
        console.error('Fetch orders error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-900">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <ShoppingBag className="w-6 h-6 text-brand-400" /> My Orders & Real-Time Tracking
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          View your order history, receipts, and live status progress.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400 font-mono">
          Loading Order Records...
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-panel rounded-3xl p-16 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Orders Placed Yet</h3>
          <p className="text-xs text-slate-400">
            Explore NEXORA's catalog and place your first order today.
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-3 bg-brand-600 text-white font-bold text-xs rounded-xl"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-6">
              {/* Order Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 text-xs">
                <div className="space-y-1">
                  <div className="font-extrabold text-white text-base flex items-center gap-2">
                    Order #{order.orderId}
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {order.status}
                    </span>
                  </div>
                  <div className="text-slate-400 font-mono">
                    Placed on: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Total Amount</div>
                    <div className="text-base font-extrabold text-cyan-400">
                      ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <Link
                    to={`/orders/${order._id}`}
                    className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500 text-slate-300 hover:text-white transition-all flex items-center gap-1 font-semibold"
                  >
                    <Eye className="w-4 h-4 text-brand-400" /> View Details
                  </Link>
                </div>
              </div>

              {/* Order Timeline Visual */}
              <OrderTimeline status={order.status} history={order.statusHistory} />

              {/* Product Snippets */}
              <div className="flex flex-wrap gap-4 pt-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                    <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-950" />
                    <div className="text-xs">
                      <div className="font-bold text-slate-200 max-w-[180px] truncate">{item.name}</div>
                      <div className="text-slate-400">{item.quantity} x ₹{item.price?.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
