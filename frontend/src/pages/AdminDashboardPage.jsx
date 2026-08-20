import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  DollarSign,
  Plus,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../api/axios';

const COLORS = ['#6366f1', '#06b6d4', '#7c3aed', '#ec4899', '#14b8a6', '#f59e0b'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400 font-mono">
        Loading NEXORA Management Analytics...
      </div>
    );
  }

  const metrics = stats?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              PLACEMENT DRIVE READY
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1 flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-400" /> Admin Command Center
          </h1>
          <p className="text-xs text-slate-400 font-mono">Real-time revenue monitoring & catalog management</p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white font-bold text-xs"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Revenue</span> <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400">
            ₹{metrics.totalRevenue?.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Orders</span> <ShoppingBag className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white">{metrics.totalOrders}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Customers</span> <Users className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-xl font-black text-white">{metrics.totalUsers}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Products</span> <Package className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-xl font-black text-white">{metrics.totalProducts}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>AOV</span> <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-400">
            ₹{metrics.averageOrderValue?.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Conversion</span> <Sparkles className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-black text-white">{metrics.conversionRate}%</div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Revenue Trend Area Chart */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-400" /> Revenue & Order Trends
            </h3>
            <span className="text-xs text-slate-400 font-mono">Monthly Financial Growth</span>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyRevenue || []}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Pie Chart */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            Category Inventory Breakdown
          </h3>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categorySales || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {(stats.categorySales || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Top Performing Products</h3>
          <Link to="/admin/products" className="text-xs font-bold text-brand-400 hover:underline">
            Manage Catalog
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {stats.topProducts?.map((prod) => (
                <tr key={prod._id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-4 flex items-center gap-3 font-bold text-white">
                    <img src={prod.images?.[0]} alt="" className="w-9 h-9 rounded-lg object-cover bg-slate-900" />
                    <span className="truncate max-w-xs">{prod.name}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-400">₹{prod.price?.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-amber-400 font-bold">{prod.rating} ★ ({prod.reviewCount})</td>
                  <td className="py-3 px-4 font-mono font-semibold">{prod.stock} units</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
