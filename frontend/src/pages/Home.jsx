import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Clock,
  Flame,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Smartphone,
  Watch,
  Gamepad2,
  ChevronRight
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catsRes, trendingRes, flashRes, recsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?trending=true&limit=8'),
          api.get('/products?flashDeal=true&limit=4'),
          api.get('/products/recommendations/user')
        ]);
        setCategories(catsRes.data || []);
        setTrendingProducts(trendingRes.data?.products || []);
        setFlashDeals(flashRes.data?.products || []);
        setRecommendedProducts(recsRes.data || []);
      } catch (err) {
        console.error('Home data load error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 overflow-hidden">
        {/* Background Radial Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-tr from-brand-600/20 via-violet-600/15 to-cyan-400/10 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-cyan-400" /> NEXORA Next-Gen Marketplace 2026
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Technology that fits your{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400">
                  lifestyle.
                </span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Discover flagship 4K displays, studio acoustic gear, magnetic mechanical keyboards, and ambient smart tech crafted for high performers.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/products"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-bold text-sm shadow-glow-indigo hover:shadow-indigo-500/50 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  Explore Collection <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/products?trending=true"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-card text-slate-200 hover:text-white font-bold text-sm hover:bg-slate-900 border border-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <Flame className="w-4 h-4 text-rose-400" /> View Trending
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-900/80 max-w-md mx-auto lg:mx-0 text-center lg:text-left">
                <div>
                  <div className="text-2xl font-black text-white">30+</div>
                  <div className="text-xs text-slate-400 font-medium">Tech Flagships</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-cyan-400">99.8%</div>
                  <div className="text-xs text-slate-400 font-medium">Customer Rating</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-brand-400">24/7</div>
                  <div className="text-xs text-slate-400 font-medium">Live Support</div>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Graphic Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative aspect-square max-w-md mx-auto rounded-3xl overflow-hidden glass-panel border border-white/10 p-4 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80"
                  alt="Nexora Hero Product"
                  className="w-full h-full object-cover rounded-2xl animate-float"
                />

                {/* Floating Card 1 */}
                <div className="absolute top-6 left-6 glass-panel p-3 rounded-2xl border border-white/15 shadow-xl flex items-center gap-3 animate-pulse-slow">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Nexora Vision 4K</div>
                    <div className="text-[10px] text-cyan-400 font-mono">240Hz QD-OLED</div>
                  </div>
                </div>

                {/* Floating Card 2 */}
                <div className="absolute bottom-6 right-6 glass-panel p-3 rounded-2xl border border-white/15 shadow-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Verified Tech</div>
                    <div className="text-[10px] text-slate-400 font-mono">Official Warranty</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-400">Curated Tech</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">Explore Categories</h3>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
          >
            All Categories <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="group relative glass-card p-5 rounded-2xl flex flex-col items-center text-center space-y-3 hover:border-brand-500/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:bg-brand-600 group-hover:text-white transition-all shadow-md">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">{cat.itemCount || 5} Products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Deals Section */}
      {flashDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-rose-500/20 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40 shadow-2xl space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold uppercase">
                  <Flame className="w-4 h-4 fill-rose-400" /> Limited Time Offers
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">Flash Deals Showcase</h3>
              </div>

              {/* Timer */}
              <div className="flex items-center gap-2 bg-slate-900/90 px-4 py-2 rounded-xl border border-slate-800 font-mono text-sm">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-slate-400">Ends in:</span>
                <span className="font-extrabold text-white">
                  {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {flashDeals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">High Demand</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">Trending Products</h3>
          </div>
          <Link
            to="/products?trending=true"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
          >
            Explore All Trending <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.slice(0, 8).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Recommended For You */}
      {recommendedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <h3 className="text-2xl font-extrabold text-white">Recommended For You</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
