import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  ShoppingBag,
  Heart,
  MapPin,
  Shield,
  CreditCard,
  Plus,
  Check
} from 'lucide-react';
import api from '../api/axios';
import { setUser } from '../store/authSlice';
import { showToast } from '../store/toastSlice';

export default function UserDashboardPage() {
  const user = useSelector((state) => state.auth.user);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  // Address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: '+91 ',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });

  const dispatch = useDispatch();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders');
        setOrders(res.data || []);
      } catch (err) {
        console.error('Fetch orders error', err);
      }
    };
    fetchOrders();
  }, []);

  const totalSpent = orders.reduce((acc, ord) => acc + (ord.status !== 'Cancelled' ? ord.totalAmount : 0), 0);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/addresses', newAddr);
      dispatch(setUser({ ...user, addresses: res.data }));
      dispatch(showToast({ type: 'success', message: 'Address added successfully!' }));
      setShowAddressForm(false);
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to add address' }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* User Banner Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
            alt=""
            className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/50 shadow-glow-indigo"
          />
          <div>
            <h1 className="text-2xl font-black text-white">{user?.name}</h1>
            <p className="text-xs text-slate-400 font-mono">{user?.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-brand-500/20 text-brand-300 border border-brand-500/30">
              {user?.role === 'admin' ? 'Administrator' : 'Verified Customer'}
            </span>
          </div>
        </div>

        {user?.role === 'admin' && (
          <Link
            to="/admin"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 hover:scale-105 transition-transform flex items-center gap-2"
          >
            <Shield className="w-4 h-4" /> Open Admin Management Console
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-900 pb-2">
        {['overview', 'addresses', 'security'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
              activeTab === tab
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-medium flex justify-between">
                <span>Total Orders</span> <ShoppingBag className="w-4 h-4 text-brand-400" />
              </div>
              <div className="text-2xl font-black text-white">{orders.length}</div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-medium flex justify-between">
                <span>Total Spent</span> <CreditCard className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-cyan-400">
                ₹{totalSpent.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-medium flex justify-between">
                <span>Saved Items</span> <Heart className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-black text-white">{wishlistItems?.length || 0}</div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-medium flex justify-between">
                <span>Saved Addresses</span> <MapPin className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-white">{user?.addresses?.length || 0}</div>
            </div>
          </div>

          {/* Recent Orders List */}
          <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Orders</h3>
              <Link to="/orders" className="text-xs font-bold text-brand-400 hover:underline">
                View All Orders
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">No orders found.</div>
            ) : (
              orders.slice(0, 3).map((ord) => (
                <div key={ord._id} className="flex justify-between items-center p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div>
                    <div className="font-bold text-white">Order #{ord.orderId}</div>
                    <div className="text-slate-400">{new Date(ord.createdAt).toLocaleDateString()} • {ord.status}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-cyan-400">₹{ord.totalAmount?.toLocaleString('en-IN')}</div>
                    <Link to={`/orders/${ord._id}`} className="text-brand-400 hover:underline text-[11px]">
                      View Receipt
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Addresses */}
      {activeTab === 'addresses' && (
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-white">Saved Delivery Addresses</h3>
            <button
              onClick={() => setShowAddressForm(!showAddressForm)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add New Address
            </button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  required
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  required
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Street"
                  value={newAddr.street}
                  onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                  required
                  className="sm:col-span-2 p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  required
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Postal Code"
                  value={newAddr.postalCode}
                  onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                  required
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {user?.addresses?.map((addr, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs space-y-1 relative">
                {addr.isDefault && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    DEFAULT
                  </span>
                )}
                <div className="font-bold text-white text-sm">{addr.fullName}</div>
                <div className="text-slate-300">{addr.street}, {addr.city}</div>
                <div className="text-slate-400">{addr.state} - {addr.postalCode}</div>
                <div className="text-slate-500 pt-1">Phone: {addr.phone}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Security */}
      {activeTab === 'security' && (
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4 max-w-md">
          <h3 className="text-base font-bold text-white">Security Settings</h3>
          <p className="text-xs text-slate-400">
            Account password hashing (bcrypt) and JWT credentials are automatically active.
          </p>
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <Shield className="w-4 h-4" /> Two-Factor & Role Encryption Operational
          </div>
        </div>
      )}
    </div>
  );
}
