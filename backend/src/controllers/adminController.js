const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get admin dashboard metrics & chart data
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'customer' });
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();

  const revenueAggregation = await Order.aggregate([
    { $match: { status: { $ne: 'Cancelled' } } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
  ]);

  const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;
  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const conversionRate = totalUsers > 0 ? ((totalOrders / totalUsers) * 100).toFixed(1) : 3.4;

  // Monthly Revenue breakdown for charts (mocked/computed)
  const monthlyRevenue = [
    { month: 'Jan', revenue: Math.round(totalRevenue * 0.1), orders: Math.round(totalOrders * 0.1) },
    { month: 'Feb', revenue: Math.round(totalRevenue * 0.12), orders: Math.round(totalOrders * 0.12) },
    { month: 'Mar', revenue: Math.round(totalRevenue * 0.15), orders: Math.round(totalOrders * 0.14) },
    { month: 'Apr', revenue: Math.round(totalRevenue * 0.18), orders: Math.round(totalOrders * 0.18) },
    { month: 'May', revenue: Math.round(totalRevenue * 0.22), orders: Math.round(totalOrders * 0.22) },
    { month: 'Jun', revenue: Math.round(totalRevenue * 0.23), orders: Math.round(totalOrders * 0.24) }
  ];

  // Category sales breakdown
  const categorySales = await Product.aggregate([
    { $group: { _id: '$categoryName', count: { $sum: 1 } } },
    { $project: { category: '$_id', count: 1, _id: 0 } }
  ]);

  // Top products
  const topProducts = await Product.find()
    .sort({ rating: -1, reviewCount: -1 })
    .limit(5)
    .select('name price rating reviewCount stock images');

  res.status(200).json(
    new ApiResponse(
      200,
      {
        metrics: {
          totalRevenue,
          totalOrders,
          totalUsers,
          totalProducts,
          averageOrderValue,
          conversionRate
        },
        monthlyRevenue,
        categorySales,
        topProducts
      },
      'Dashboard stats fetched successfully'
    )
  );
});

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, users, 'Users retrieved successfully'));
});

// @desc    Update user role or active state
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (req.body.role) user.role = req.body.role;
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;

  await user.save();

  res.status(200).json(new ApiResponse(200, user, 'User updated successfully'));
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus
};
