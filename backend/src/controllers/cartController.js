const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Helper to calculate total
const calculateCartTotals = (cart) => {
  const subtotal = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  let discountAmount = 0;

  if (cart.coupon && cart.coupon.code) {
    if (cart.coupon.discountPercent) {
      discountAmount = Math.round((subtotal * cart.coupon.discountPercent) / 100);
    } else if (cart.coupon.discountAmount) {
      discountAmount = Math.min(cart.coupon.discountAmount, subtotal);
    }
  }

  const tax = Math.round((subtotal - discountAmount) * 0.18); // 18% GST/Tax
  const shippingFee = subtotal > 1999 || subtotal === 0 ? 0 : 150;
  const grandTotal = Math.max(0, subtotal - discountAmount + tax + shippingFee);

  return { subtotal, discountAmount, tax, shippingFee, grandTotal };
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const summary = calculateCartTotals(cart);

  res.status(200).json(new ApiResponse(200, { cart, summary }, 'Cart retrieved successfully'));
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  if (product.stock < quantity) {
    throw new ApiError(400, `Insufficient stock. Only ${product.stock} items available.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [{ product: productId, quantity, price: product.price }]
    });
  } else {
    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
      cart.items[itemIndex].price = product.price;
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }

    await cart.save();
  }

  cart = await Cart.findById(cart._id).populate('items.product');
  const summary = calculateCartTotals(cart);

  res.status(200).json(new ApiResponse(200, { cart, summary }, 'Item added to cart'));
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (quantity < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const product = await Product.findById(productId);
  if (product && product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} units available in stock.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
  if (itemIndex > -1) {
    cart.items[itemIndex].quantity = quantity;
    await cart.save();
  } else {
    throw new ApiError(404, 'Item not found in cart');
  }

  cart = await Cart.findById(cart._id).populate('items.product');
  const summary = calculateCartTotals(cart);

  res.status(200).json(new ApiResponse(200, { cart, summary }, 'Cart item updated'));
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found');
  }

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  await cart.save();

  cart = await Cart.findById(cart._id).populate('items.product');
  const summary = calculateCartTotals(cart);

  res.status(200).json(new ApiResponse(200, { cart, summary }, 'Item removed from cart'));
});

// @desc    Apply coupon code to cart
// @route   POST /api/cart/apply-coupon
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;

  if (!code) {
    throw new ApiError(400, 'Please enter a coupon code');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

  if (!coupon) {
    throw new ApiError(404, 'Invalid coupon code');
  }

  if (new Date() > new Date(coupon.expiresAt)) {
    throw new ApiError(400, 'This coupon code has expired');
  }

  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Cart is empty. Add items before applying coupon.');
  }

  const subtotal = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (subtotal < coupon.minPurchaseAmount) {
    throw new ApiError(400, `Minimum purchase of ₹${coupon.minPurchaseAmount} required for coupon '${coupon.code}'`);
  }

  cart.coupon = {
    code: coupon.code,
    discountPercent: coupon.discountType === 'percentage' ? coupon.discountValue : 0,
    discountAmount: coupon.discountType === 'fixed' ? coupon.discountValue : 0
  };

  await cart.save();

  const summary = calculateCartTotals(cart);

  res.status(200).json(new ApiResponse(200, { cart, summary }, `Coupon '${coupon.code}' applied successfully`));
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyCoupon
};
