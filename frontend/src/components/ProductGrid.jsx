import React from 'react';
import ProductCard from './ProductCard';
import { PackageX } from 'lucide-react';

export default function ProductGrid({ products = [], loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-4 animate-pulse space-y-4">
            <div className="aspect-[4/3] rounded-xl bg-slate-800/80" />
            <div className="h-4 bg-slate-800 rounded w-1/3" />
            <div className="h-5 bg-slate-800 rounded w-3/4" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-6 bg-slate-800 rounded w-1/2" />
              <div className="h-8 w-8 bg-slate-800 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto my-8">
        <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <PackageX className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white">No products found</h3>
        <p className="text-sm text-slate-400">
          We couldn't find any products matching your current filters or search query. Try resetting your active filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
