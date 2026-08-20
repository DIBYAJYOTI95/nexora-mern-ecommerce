import React from 'react';
import { Filter, RotateCcw, Star, Check } from 'lucide-react';

export default function FilterSidebar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedBrands = [],
  onToggleBrand,
  priceRange,
  onChangePriceRange,
  selectedRating,
  onSelectRating,
  inStockOnly,
  onToggleInStock,
  onResetFilters
}) {
  const brandsList = ['Nexora', 'Aether', 'SonicAir', 'Apex', 'Lumina', 'Omni', 'ViperX', 'Aura'];

  return (
    <div className="glass-card rounded-2xl p-5 space-y-6 border border-slate-800/80">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-400" /> Filter Catalog
        </h3>
        <button
          onClick={onResetFilters}
          className="text-xs text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1 font-medium"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Category</h4>
        <div className="space-y-1">
          <button
            onClick={() => onSelectCategory('')}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              !selectedCategory
                ? 'bg-brand-600/30 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => onSelectCategory(cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex justify-between items-center transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-brand-600/30 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <span>{cat.name}</span>
              {cat.itemCount > 0 && (
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded-full text-slate-500 font-mono">
                  {cat.itemCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Max Price</h4>
          <span className="text-xs font-bold text-cyan-400">₹{priceRange?.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min="1000"
          max="150000"
          step="1000"
          value={priceRange}
          onChange={(e) => onChangePriceRange(Number(e.target.value))}
          className="w-full accent-brand-500 cursor-pointer bg-slate-800 rounded-lg h-1.5"
        />
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>₹1,000</span>
          <span>₹150,000</span>
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2.5 pt-4 border-t border-slate-800/80">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Brand</h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brandsList.map((brand) => {
            const isChecked = selectedBrands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2 text-xs text-slate-300 hover:text-white cursor-pointer select-none py-1 px-2 rounded-lg hover:bg-slate-900/40"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleBrand(brand)}
                  className="rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-0 w-3.5 h-3.5"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2 pt-4 border-t border-slate-800/80">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Minimum Rating</h4>
        <div className="space-y-1">
          {[4, 3, 2].map((stars) => (
            <button
              key={stars}
              onClick={() => onSelectRating(selectedRating === stars ? 0 : stars)}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs flex items-center justify-between transition-all ${
                selectedRating === stars
                  ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-1 text-amber-400">
                {stars} <Star className="w-3.5 h-3.5 fill-amber-400" /> & up
              </div>
              {selectedRating === stars && <Check className="w-3.5 h-3.5 text-amber-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4 border-t border-slate-800/80">
        <label className="flex items-center justify-between text-xs font-bold text-slate-300 cursor-pointer">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={onToggleInStock}
            className="rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-0 w-4 h-4"
          />
        </label>
      </div>
    </div>
  );
}
