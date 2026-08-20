const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Helper function to update product rating stats
const updateProductRatingStats = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const reviewCount = reviews.length;
  const averageRating = reviewCount > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1) : 4.5;

  await Product.findByIdAndUpdate(productId, {
    rating: Number(averageRating),
    reviewCount
  });
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const reviews = await Review.find({ product: productId }).sort({ createdAt: -1 });

  // Rating breakdown stats (5 star, 4 star...)
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    if (breakdown[r.rating] !== undefined) breakdown[r.rating]++;
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { reviews, total: reviews.length, breakdown },
      'Product reviews fetched successfully'
    )
  );
});

// @desc    Create or update product review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;

  if (!rating || !comment) {
    throw new ApiError(400, 'Please provide both rating and review comment');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Check verified purchase
  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    status: { $in: ['Delivered', 'Shipped', 'Processing', 'Confirmed', 'Packed'] }
  });

  const existingReview = await Review.findOne({ product: productId, user: req.user._id });

  if (existingReview) {
    existingReview.rating = rating;
    existingReview.comment = comment;
    await existingReview.save();
    await updateProductRatingStats(productId);
    return res.status(200).json(new ApiResponse(200, existingReview, 'Review updated successfully'));
  }

  const review = await Review.create({
    user: req.user._id,
    userName: req.user.name,
    userAvatar: req.user.avatar,
    product: productId,
    rating,
    comment,
    verifiedPurchase: !!hasPurchased
  });

  await updateProductRatingStats(productId);

  res.status(201).json(new ApiResponse(201, review, 'Review submitted successfully'));
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to delete this review');
  }

  const productId = review.product;
  await review.deleteOne();
  await updateProductRatingStats(productId);

  res.status(200).json(new ApiResponse(200, null, 'Review deleted successfully'));
});

module.exports = {
  getProductReviews,
  createReview,
  deleteReview
};
