import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag,
  Heart,
  Check,
  Truck,
  ShieldCheck,
  Star,
  MessageSquare,
  ArrowRight,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import api from '../api/axios';
import { addToCartThunk } from '../store/cartSlice';
import { toggleWishlistThunk } from '../store/wishlistSlice';
import { showToast } from '../store/toastSlice';
import Rating from '../components/Rating';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewBreakdown, setReviewBreakdown] = useState({});
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => (item._id || item) === product?._id);

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${idOrSlug}`);
        const prod = res.data;
        setProduct(prod);
        setSelectedImage(prod.images?.[0] || '');

        // Fetch reviews
        const reviewsRes = await api.get(`/reviews/product/${prod._id}`);
        setReviews(reviewsRes.data?.reviews || []);
        setReviewBreakdown(reviewsRes.data?.breakdown || {});

        // Fetch recommendations
        const recsRes = await api.get(
          `/products/recommendations/user?categoryId=${prod.category?._id || ''}&currentProductId=${prod._id}`
        );
        setRelatedProducts(recsRes.data || []);
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 font-mono">
        Loading NEXORA Product Specs...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Product Not Found</h2>
        <Link to="/products" className="text-brand-400 underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to add items to cart' }));
      navigate('/login');
      return;
    }
    await dispatch(addToCartThunk({ productId: product._id, quantity }));
    dispatch(showToast({ type: 'success', message: `${product.name} added to cart!` }));
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to save to wishlist' }));
      return;
    }
    await dispatch(toggleWishlistThunk(product._id));
    dispatch(
      showToast({
        type: 'success',
        message: isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'
      })
    );
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(showToast({ type: 'info', message: 'Please login to submit a review' }));
      return;
    }
    if (!newComment.trim()) return;

    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product._id,
        rating: newRating,
        comment: newComment
      });
      dispatch(showToast({ type: 'success', message: 'Review submitted successfully!' }));
      setNewComment('');

      // Refresh reviews
      const reviewsRes = await api.get(`/reviews/product/${product._id}`);
      setReviews(reviewsRes.data?.reviews || []);
      setReviewBreakdown(reviewsRes.data?.breakdown || {});
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to submit review' }));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/" className="hover:text-white">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-white">
          Shop
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-cyan-400 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden glass-panel border border-slate-800 bg-slate-900">
            <img src={selectedImage} alt={product.name} className="w-full h-full object-cover" />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 px-3.5 py-1.5 text-xs font-extrabold bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full shadow-lg">
                {product.discount}% OFF
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === img ? 'border-cyan-400 scale-105 shadow-glow-cyan' : 'border-slate-800 opacity-60'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-widest text-brand-400 font-mono">
                {product.brand} • {product.categoryName}
              </span>
              <Rating value={product.rating} count={product.reviewCount} size="lg" />
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-4 pt-1">
              <span className="text-4xl font-black text-white">
                ₹{product.price?.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xl text-slate-500 line-through">
                  ₹{product.originalPrice?.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <p className="text-slate-300 text-sm leading-relaxed pt-2">{product.description}</p>
          </div>

          {/* Stock & Delivery Signals */}
          <div className="p-4 rounded-2xl glass-card border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Availability Status:</span>
              {product.stock > 0 ? (
                <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units left)
                </span>
              ) : (
                <span className="text-rose-400 font-bold bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-300 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" /> Free Express Delivery
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-400" /> 1-Year Official Warranty
              </div>
            </div>
          </div>

          {/* Purchase Controls */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-700 rounded-xl bg-slate-900 p-1.5">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                >
                  -
                </button>
                <span className="w-12 text-center font-bold text-white text-base">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-9 h-9 flex items-center justify-center text-slate-300 hover:bg-slate-800 rounded-lg text-lg font-bold"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 py-4 px-6 rounded-xl bg-slate-900 border border-slate-700 hover:border-brand-500 text-white font-bold text-sm shadow-md hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4 text-cyan-400" /> Add to Cart
              </button>

              <button
                onClick={handleToggleWishlist}
                className={`p-4 rounded-xl border transition-all ${
                  isWishlisted
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-rose-400'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-400' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              Buy Now with Instant Express Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Specifications Breakdown */}
      {product.specifications?.length > 0 && (
        <section className="glass-panel rounded-3xl p-8 border border-slate-800 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" /> Technical Specifications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {product.specifications.map((spec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex justify-between items-center text-sm"
              >
                <span className="text-slate-400 font-medium">{spec.key}</span>
                <span className="font-bold text-slate-200">{spec.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="glass-panel rounded-3xl p-8 border border-slate-800 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h3 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-cyan-400" /> Customer Reviews & Ratings
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Verified NEXORA buyer experiences
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 px-5 py-3 rounded-2xl border border-slate-800">
            <span className="text-3xl font-black text-white">{product.rating}</span>
            <div className="space-y-1">
              <Rating value={product.rating} showLabel={false} />
              <div className="text-[10px] text-slate-400 font-mono">{product.reviewCount} total reviews</div>
            </div>
          </div>
        </div>

        {/* Submit Review Form */}
        <form onSubmit={handleSubmitReview} className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-white">Write a Customer Review</h4>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Your Rating:</span>
            <div className="flex gap-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setNewRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star className={`w-5 h-5 ${newRating >= star ? 'fill-amber-400' : 'text-slate-600'}`} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows="3"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your experience with this product..."
            required
            className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:border-brand-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={submittingReview}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
          >
            Submit Verified Review
          </button>
        </form>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No customer reviews yet. Be the first to leave a review!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={rev.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        {rev.userName}
                        {rev.verifiedPurchase && (
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Rating value={rev.rating} showLabel={false} />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h3 className="text-xl font-bold text-white">Related Products You Might Like</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.slice(0, 4).map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
