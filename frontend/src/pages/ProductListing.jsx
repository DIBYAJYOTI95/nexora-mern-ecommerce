import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import ProductGrid from '../components/ProductGrid';
import FilterSidebar from '../components/FilterSidebar';

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State derived from URL query parameters
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const brandParam = searchParams.get('brand') ? searchParams.get('brand').split(',') : [];
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '150000';
  const ratingParam = searchParams.get('rating') ? Number(searchParams.get('rating')) : 0;
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const flashDealParam = searchParams.get('flashDeal') === 'true';
  const trendingParam = searchParams.get('trending') === 'true';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Helper to update search params in URL
  const updateParams = (newParams) => {
    const current = Object.fromEntries(searchParams.entries());
    const merged = { ...current, ...newParams, page: '1' }; // Reset to page 1 on filter change

    // Clean empty keys
    Object.keys(merged).forEach((key) => {
      if (!merged[key] || merged[key] === '0' || merged[key] === 'false') {
        delete merged[key];
      }
    });

    setSearchParams(merged);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data || []);
      } catch (err) {
        console.error('Failed to fetch categories', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = `/products?page=${pageParam}&limit=12&sort=${sortParam}`;
        if (categoryParam) url += `&category=${encodeURIComponent(categoryParam)}`;
        if (searchParam) url += `&search=${encodeURIComponent(searchParam)}`;
        if (brandParam.length > 0) url += `&brand=${encodeURIComponent(brandParam.join(','))}`;
        if (minPriceParam) url += `&minPrice=${minPriceParam}`;
        if (maxPriceParam && maxPriceParam !== '150000') url += `&maxPrice=${maxPriceParam}`;
        if (ratingParam > 0) url += `&rating=${ratingParam}`;
        if (flashDealParam) url += `&flashDeal=true`;
        if (trendingParam) url += `&trending=true`;

        const res = await api.get(url);
        setProducts(res.data?.products || []);
        setPagination(res.data?.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) {
        console.error('Fetch products error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  const handleResetFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {categoryParam
              ? `${categoryParam.toUpperCase()} Collection`
              : searchParam
              ? `Search Results for "${searchParam}"`
              : flashDealParam
              ? 'Flash Sale Deals'
              : 'Product Discovery Catalog'}
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Showing {pagination.total} flagship products available
          </p>
        </div>

        {/* Sort and Mobile filter toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="lg:hidden px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-200 flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filters
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Sort by:</span>
            <select
              value={sortParam}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none cursor-pointer font-semibold"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popularity">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(categoryParam || searchParam || brandParam.length > 0 || ratingParam > 0) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 font-mono">Active Filters:</span>
          {categoryParam && (
            <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold flex items-center gap-1 border border-brand-500/30">
              Category: {categoryParam}
              <button onClick={() => updateParams({ category: '' })}>
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          )}
          {searchParam && (
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-semibold flex items-center gap-1 border border-cyan-500/30">
              Search: "{searchParam}"
              <button onClick={() => updateParams({ search: '' })}>
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          )}
          {brandParam.map((b) => (
            <span
              key={b}
              className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold flex items-center gap-1 border border-indigo-500/30"
            >
              Brand: {b}
              <button
                onClick={() =>
                  updateParams({ brand: brandParam.filter((item) => item !== b).join(',') })
                }
              >
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          ))}
          <button
            onClick={handleResetFilters}
            className="text-xs text-slate-400 hover:text-rose-400 underline font-semibold ml-2"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Grid Layout with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-24">
          <FilterSidebar
            categories={categories}
            selectedCategory={categoryParam}
            onSelectCategory={(cat) => updateParams({ category: cat })}
            selectedBrands={brandParam}
            onToggleBrand={(b) => {
              const updated = brandParam.includes(b)
                ? brandParam.filter((item) => item !== b)
                : [...brandParam, b];
              updateParams({ brand: updated.join(',') });
            }}
            priceRange={Number(maxPriceParam)}
            onChangePriceRange={(val) => updateParams({ maxPrice: String(val) })}
            selectedRating={ratingParam}
            onSelectRating={(r) => updateParams({ rating: String(r) })}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Product Grid & Pagination */}
        <div className="lg:col-span-3 space-y-8">
          <ProductGrid products={products} loading={loading} />

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6 border-t border-slate-900">
              <button
                disabled={pagination.page <= 1}
                onClick={() => {
                  const current = Object.fromEntries(searchParams.entries());
                  setSearchParams({ ...current, page: String(pagination.page - 1) });
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono text-slate-400 px-4">
                Page <span className="text-white font-bold">{pagination.page}</span> of{' '}
                <span className="text-white font-bold">{pagination.pages}</span>
              </span>

              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => {
                  const current = Object.fromEntries(searchParams.entries());
                  setSearchParams({ ...current, page: String(pagination.page + 1) });
                }}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
