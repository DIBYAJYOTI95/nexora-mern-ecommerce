const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  res.status(200).json(new ApiResponse(200, wishlist.products, 'Wishlist retrieved successfully'));
});

// @desc    Toggle product in wishlist
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
    return res.status(200).json(new ApiResponse(200, { added: true, productId }, 'Added to wishlist'));
  }

  const exists = wishlist.products.some((p) => p.toString() === productId);

  if (exists) {
    wishlist.products = wishlist.products.filter((p) => p.toString() !== productId);
    await wishlist.save();
    return res.status(200).json(new ApiResponse(200, { added: false, productId }, 'Removed from wishlist'));
  } else {
    wishlist.products.push(productId);
    await wishlist.save();
    return res.status(200).json(new ApiResponse(200, { added: true, productId }, 'Added to wishlist'));
  }
});

module.exports = {
  getWishlist,
  toggleWishlist
};
