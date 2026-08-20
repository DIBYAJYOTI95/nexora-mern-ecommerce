import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Send, ShieldCheck, Truck, RotateCcw, Headphones, Heart } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-slate-950 border-t border-slate-900 text-slate-400 text-xs mt-20 relative overflow-hidden">
      {/* Top Guarantee Trust Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-slate-900">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5 p-4 rounded-2xl glass-card">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-white text-sm">Secure Payments</h5>
              <p className="text-[11px] text-slate-500">256-Bit Encrypted</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl glass-card">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-white text-sm">Express Delivery</h5>
              <p className="text-[11px] text-slate-500">Free over ₹1,999</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl glass-card">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-white text-sm">30-Day Easy Returns</h5>
              <p className="text-[11px] text-slate-500">Hassle-free refunds</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl glass-card">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h5 className="font-bold text-white text-sm">24/7 Expert Support</h5>
              <p className="text-[11px] text-slate-500">Dedicated tech team</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand info */}
        <div className="md:col-span-2 space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-cyan-400 p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <span className="text-xl font-extrabold text-white tracking-wider">NEXORA</span>
          </Link>

          <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
            NEXORA is a premier technology-driven lifestyle marketplace selling next-generation electronics, high-fidelity spatial audio, magnetic rapid-trigger keyboards, and ambient smart home devices.
          </p>

          <div className="pt-2">
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-2.5">
              Join the NEXORA Insider
            </h5>
            {subscribed ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
                🎉 Thank you for subscribing to NEXORA updates!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs focus:border-brand-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider">Shop Categories</h4>
          <ul className="space-y-2">
            <li>
              <Link to="/products?category=electronics" className="hover:text-cyan-300 transition-colors">
                Electronics & Displays
              </Link>
            </li>
            <li>
              <Link to="/products?category=audio" className="hover:text-cyan-300 transition-colors">
                Studio Audio & ANC Pods
              </Link>
            </li>
            <li>
              <Link to="/products?category=gaming" className="hover:text-cyan-300 transition-colors">
                High-FPS Gaming Gear
              </Link>
            </li>
            <li>
              <Link to="/products?category=wearables" className="hover:text-cyan-300 transition-colors">
                Titanium Smartwatches
              </Link>
            </li>
            <li>
              <Link to="/products?category=accessories" className="hover:text-cyan-300 transition-colors">
                GaN Fast Chargers
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider">Account & Orders</h4>
          <ul className="space-y-2">
            <li>
              <Link to="/dashboard" className="hover:text-cyan-300 transition-colors">
                Customer Dashboard
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-cyan-300 transition-colors">
                Order History & Tracking
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-cyan-300 transition-colors">
                Saved Wishlist Items
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-cyan-300 transition-colors">
                Admin Management Console
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider">Legal & Corporate</h4>
          <ul className="space-y-2">
            <li>
              <a href="#" className="hover:text-cyan-300 transition-colors">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-cyan-300 transition-colors">
                Terms of Service
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-cyan-300 transition-colors">
                Return & Refund Policy
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-cyan-300 transition-colors">
                Software Architecture Docs
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-slate-900 bg-slate-950 py-6 text-center text-slate-500 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} NEXORA Inc. Built for Software Engineering Placement Drive.</p>
          <div className="flex items-center gap-2 text-slate-400">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>using MERN Stack</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
