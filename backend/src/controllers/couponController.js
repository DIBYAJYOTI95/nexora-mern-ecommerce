const Coupon = require('../models/Coupon');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, coupons, 'Coupons fetched successfully'));
});

// @desc    Create a new coupon (Admin)
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const { code, discountType, discountValue, minPurchaseAmount, expiresAt, usageLimit } = req.body;

  if (!code || !discountValue || !expiresAt) {
    throw new ApiError(400, 'Code, discount value, and expiration date are required');
  }

  const existing = await Coupon.findOne({ code: code.toUpperCase() });
  if (existing) {
    throw new ApiError(400, 'Coupon code already exists');
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    discountType: discountType || 'percentage',
    discountValue,
    minPurchaseAmount: minPurchaseAmount || 0,
    expiresAt,
    usageLimit: usageLimit || 100
  });

  res.status(201).json(new ApiResponse(201, coupon, 'Coupon created successfully'));
});

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    throw new ApiError(404, 'Coupon not found');
  }

  await coupon.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Coupon deleted successfully'));
});

module.exports = {
  getCoupons,
  createCoupon,
  deleteCoupon
};
