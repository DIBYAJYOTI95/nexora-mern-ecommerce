import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await api.get(`/products?search=${encodeURIComponent(query)}&limit=6`);
        setResults(response.data?.products || []);
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectProduct = (product) => {
    onClose();
    navigate(`/products/${product.slug || product._id}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      navigate(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="relative w-full max-w-2xl glass-panel rounded-2xl p-6 shadow-2xl border border-white/10 overflow-hidden space-y-6"
        >
          {/* Search Input Bar */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="absolute left-4 w-5 h-5 text-brand-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gadgets, 4K monitors, ANC audio..."
              autoFocus
              className="w-full pl-12 pr-12 py-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-brand-500 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-4 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Live Search Results */}
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-sm text-slate-400">Searching NEXORA catalog...</div>
            ) : query && results.length > 0 ? (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Top Product Matches
                </h4>
                <div className="divide-y divide-slate-800/60">
                  {results.map((product) => (
                    <div
                      key={product._id}
                      onClick={() => handleSelectProduct(product)}
                      className="p-3 rounded-xl hover:bg-slate-900/80 cursor-pointer flex items-center justify-between transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0]}
                          alt=""
                          className="w-12 h-12 rounded-lg object-cover bg-slate-900 border border-slate-800"
                        />
                        <div>
                          <h5 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                            {product.name}
                          </h5>
                          <span className="text-xs text-slate-400">
                            {product.brand} • {product.categoryName}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-white">
                          ₹{product.price?.toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          View details <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : query && results.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-400">
                No products found for "{query}". Try searching "Headphones" or "Monitor".
              </div>
            ) : (
              /* Popular Quick Searches */
              <div className="space-y-4 pt-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Popular Searches
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {['4K OLED Monitor', 'ANC Headphones', 'Rapid Trigger Keyboard', 'Smartwatch', 'GaN Charger'].map(
                      (term) => (
                        <button
                          key={term}
                          onClick={() => setQuery(term)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 hover:border-brand-500 hover:text-white transition-all"
                        >
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-800">
            <span>Press ESC to close</span>
            <button onClick={onClose} className="text-brand-400 hover:underline">
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
