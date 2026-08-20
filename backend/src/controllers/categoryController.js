const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all categories with item counts
// @route   GET /api/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });

  // Update real counts
  const categoriesWithCounts = await Promise.all(
    categories.map(async (cat) => {
      const count = await Product.countDocuments({ category: cat._id });
      return {
        ...cat.toObject(),
        itemCount: count
      };
    })
  );

  res.status(200).json(new ApiResponse(200, categoriesWithCounts, 'Categories fetched successfully'));
});

// @desc    Create new category (Admin)
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, icon } = req.body;

  if (!name) {
    throw new ApiError(400, 'Category name is required');
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  const categoryExists = await Category.findOne({ slug });
  if (categoryExists) {
    throw new ApiError(400, 'Category already exists');
  }

  const category = await Category.create({
    name,
    slug,
    description,
    image,
    icon
  });

  res.status(201).json(new ApiResponse(201, category, 'Category created successfully'));
});

module.exports = {
  getCategories,
  createCategory
};
