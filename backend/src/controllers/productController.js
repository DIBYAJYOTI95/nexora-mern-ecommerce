const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all products with filtering, searching, sorting & pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  const filter = {};

  // Search keyword (text index or regex fallback)
  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { brand: searchRegex },
      { categoryName: searchRegex }
    ];
  }

  // Category Filter
  if (req.query.category) {
    if (req.query.category.match(/^[0-9a-fA-F]{24}$/)) {
      filter.category = req.query.category;
    } else {
      const cat = await Category.findOne({ slug: req.query.category.toLowerCase() });
      if (cat) {
        filter.category = cat._id;
      } else {
        filter.categoryName = new RegExp(`^${req.query.category}$`, 'i');
      }
    }
  }

  // Brand Filter
  if (req.query.brand) {
    const brands = req.query.brand.split(',');
    filter.brand = { $in: brands.map((b) => new RegExp(`^${b.trim()}$`, 'i')) };
  }

  // Price Range
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }

  // Minimum Rating
  if (req.query.rating) {
    filter.rating = { $gte: Number(req.query.rating) };
  }

  // Availability / Stock
  if (req.query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  // Featured / Trending / Flash Deal flags
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.trending === 'true') filter.trending = true;
  if (req.query.flashDeal === 'true') filter.flashDeal = true;

  // Sorting
  let sortOption = { createdAt: -1 };
  if (req.query.sort) {
    switch (req.query.sort) {
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'popularity':
        sortOption = { reviewCount: -1, rating: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        products,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      },
      'Products fetched successfully'
    )
  );
});

// @desc    Get single product by ID or slug
// @route   GET /api/products/:idOrSlug
// @access  Public
const getProductDetails = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  let product;

  if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
    product = await Product.findById(idOrSlug).populate('category', 'name slug');
  } else {
    product = await Product.findOne({ slug: idOrSlug.toLowerCase() }).populate('category', 'name slug');
  }

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json(new ApiResponse(200, product, 'Product details fetched successfully'));
});

// @desc    Get product recommendations based on category / popularity
// @route   GET /api/products/recommendations/user
// @access  Public
const getRecommendations = asyncHandler(async (req, res) => {
  const { categoryId, currentProductId } = req.query;

  const filter = {};
  if (currentProductId) filter._id = { $ne: currentProductId };
  if (categoryId) filter.category = categoryId;

  let recommendations = await Product.find(filter)
    .sort({ rating: -1, reviewCount: -1 })
    .limit(8);

  if (recommendations.length < 4) {
    recommendations = await Product.find({ _id: { $ne: currentProductId } })
      .sort({ rating: -1 })
      .limit(8);
  }

  res.status(200).json(new ApiResponse(200, recommendations, 'Recommendations fetched successfully'));
});

// @desc    Create new product (Admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    originalPrice,
    category,
    categoryName,
    brand,
    images,
    specifications,
    stock,
    featured,
    trending,
    flashDeal
  } = req.body;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();
  const calculatedDiscount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const product = await Product.create({
    name,
    slug,
    description,
    price,
    originalPrice,
    discount: calculatedDiscount,
    category,
    categoryName: categoryName || 'Tech',
    brand,
    images,
    specifications: specifications || [],
    stock: stock !== undefined ? stock : 10,
    featured: !!featured,
    trending: !!trending,
    flashDeal: !!flashDeal
  });

  res.status(201).json(new ApiResponse(201, product, 'Product created successfully'));
});

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (req.body.originalPrice && req.body.price) {
    req.body.discount = Math.round(((req.body.originalPrice - req.body.price) / req.body.originalPrice) * 100);
  }

  const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json(new ApiResponse(200, updatedProduct, 'Product updated successfully'));
});

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  await product.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Product deleted successfully'));
});

module.exports = {
  getProducts,
  getProductDetails,
  getRecommendations,
  createProduct,
  updateProduct,
  deleteProduct
};
