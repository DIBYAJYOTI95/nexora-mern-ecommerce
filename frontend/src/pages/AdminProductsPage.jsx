import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X, Check } from 'lucide-react';
import api from '../api/axios';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/toastSlice';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    categoryName: '',
    price: '',
    originalPrice: '',
    stock: 15,
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80'],
    description: '',
    featured: false,
    trending: false,
    flashDeal: false
  });

  const dispatch = useDispatch();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?limit=50&search=${encodeURIComponent(search)}`),
        api.get('/categories')
      ]);
      setProducts(prodRes.data?.products || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Fetch products error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      brand: 'Nexora',
      category: categories[0]?._id || '',
      categoryName: categories[0]?.name || 'Electronics',
      price: '',
      originalPrice: '',
      stock: 15,
      images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80'],
      description: 'Next-generation tech flagship with high performance build.',
      featured: false,
      trending: false,
      flashDeal: false
    });
    setShowModal(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingId(prod._id);
    setFormData({
      name: prod.name,
      brand: prod.brand,
      category: prod.category?._id || categories[0]?._id || '',
      categoryName: prod.categoryName || 'Electronics',
      price: prod.price,
      originalPrice: prod.originalPrice,
      stock: prod.stock,
      images: prod.images || [],
      description: prod.description,
      featured: prod.featured || false,
      trending: prod.trending || false,
      flashDeal: prod.flashDeal || false
    });
    setShowModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, formData);
        dispatch(showToast({ type: 'success', message: 'Product updated successfully!' }));
      } else {
        await api.post('/products', formData);
        dispatch(showToast({ type: 'success', message: 'Product created successfully!' }));
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to save product' }));
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      dispatch(showToast({ type: 'success', message: 'Product deleted' }));
      fetchProducts();
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Delete failed' }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-900">
        <div>
          <h1 className="text-2xl font-black text-white">Product Inventory Manager</h1>
          <p className="text-xs text-slate-400 font-mono">Create, update pricing, stock, and promo flags</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search catalog..."
              className="pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:border-brand-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Flags</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {products.map((prod) => (
                <tr key={prod._id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-4 flex items-center gap-3 font-bold text-white">
                    <img src={prod.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-900 border border-slate-800" />
                    <span className="truncate max-w-xs">{prod.name}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-300 font-semibold">{prod.brand}</td>
                  <td className="py-3 px-4 font-bold text-cyan-400">₹{prod.price?.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 font-mono font-semibold">{prod.stock}</td>
                  <td className="py-3 px-4 space-x-1">
                    {prod.featured && <span className="px-2 py-0.5 text-[9px] font-bold bg-brand-500/20 text-brand-300 rounded">Featured</span>}
                    {prod.trending && <span className="px-2 py-0.5 text-[9px] font-bold bg-cyan-500/20 text-cyan-300 rounded">Trending</span>}
                    {prod.flashDeal && <span className="px-2 py-0.5 text-[9px] font-bold bg-rose-500/20 text-rose-300 rounded">Flash</span>}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => handleOpenEdit(prod)} className="p-2 text-slate-400 hover:text-cyan-300">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteProduct(prod._id)} className="p-2 text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">{editingId ? 'Edit Product' : 'Create New Product'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Product Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Brand</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    required
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const selectedCat = categories.find((c) => c._id === e.target.value);
                      setFormData({ ...formData, category: e.target.value, categoryName: selectedCat?.name || 'Tech' });
                    }}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    required
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Original Price (₹)</label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                    required
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Stock Count</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    required
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Image URL</label>
                <input
                  type="text"
                  value={formData.images[0] || ''}
                  onChange={(e) => setFormData({ ...formData, images: [e.target.value] })}
                  required
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.trending}
                    onChange={(e) => setFormData({ ...formData, trending: e.target.checked })}
                  />
                  Trending
                </label>
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.flashDeal}
                    onChange={(e) => setFormData({ ...formData, flashDeal: e.target.checked })}
                  />
                  Flash Deal
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-brand-600 text-white rounded-xl font-bold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
