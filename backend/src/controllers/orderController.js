const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentInfo, subtotal, discount, tax, shippingFee, totalAmount } = req.body;

  if (!items || items.length === 0) {
    throw new ApiError(400, 'Order cannot be created with an empty item list.');
  }

  if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
    throw new ApiError(400, 'Complete shipping address is required.');
  }

  // 1. Verify inventory & deduct stock
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      throw new ApiError(404, `Product '${item.name}' not found.`);
    }

    if (product.stock < item.quantity) {
      throw new ApiError(400, `Stock insufficient for '${product.name}'. Only ${product.stock} left.`);
    }

    product.stock -= item.quantity;
    await product.save();
  }

  // 2. Create Order document
  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentInfo: paymentInfo || { id: 'PAY-' + Date.now(), status: 'Paid', method: 'Card' },
    subtotal,
    discount: discount || 0,
    tax,
    shippingFee: shippingFee || 0,
    totalAmount,
    status: 'Processing',
    statusHistory: [
      {
        status: 'Processing',
        note: 'Order placed successfully. Payment confirmed.'
      }
    ]
  });

  // 3. Clear User Cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], coupon: null });

  // 4. Create Notification
  await Notification.create({
    user: req.user._id,
    title: 'Order Placed Successfully! 🎉',
    message: `Your order #${order.orderId} of ₹${totalAmount.toLocaleString('en-IN')} has been confirmed.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(201).json(new ApiResponse(201, order, 'Order created successfully'));
});

// @desc    Get logged in user orders
// @route   GET /api/orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, orders, 'User orders fetched successfully'));
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Ensure user owns order or is admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to view this order');
  }

  res.status(200).json(new ApiResponse(200, order, 'Order details fetched successfully'));
});

// @desc    Update order status (Admin - State Machine Enforced)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Validate state machine transition
  if (!order.canTransitionTo(status)) {
    throw new ApiError(
      400,
      `Invalid order status transition from '${order.status}' to '${status}'.`
    );
  }

  order.status = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note: note || `Order status updated to ${status}`
  });

  if (status === 'Returned') {
    order.returnInfo = order.returnInfo || {};
    order.returnInfo.refundStatus = 'Approved';
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
  }

  await order.save();

  // Send Notification to user
  await Notification.create({
    user: order.user,
    title: `Order Status Update: ${status}`,
    message: `Your order #${order.orderId} is now ${status}.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(200).json(new ApiResponse(200, order, `Order status updated to ${status}`));
});

// @desc    Request Return for Delivered Order
// @route   PUT /api/orders/:id/return
// @access  Private
const requestReturn = asyncHandler(async (req, res) => {
  const { reason, comments } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to request return for this order');
  }

  if (order.status !== 'Delivered') {
    throw new ApiError(400, `Return can only be requested for orders with 'Delivered' status.`);
  }

  if (!reason) {
    throw new ApiError(400, 'Please select a reason for returning the item.');
  }

  order.status = 'Return Requested';
  order.returnInfo = {
    reason,
    comments: comments || '',
    requestedAt: new Date(),
    refundStatus: 'Pending'
  };
  order.statusHistory.push({
    status: 'Return Requested',
    timestamp: new Date(),
    note: `Return requested by customer. Reason: ${reason}`
  });

  await order.save();

  // Send Notification to user
  await Notification.create({
    user: order.user,
    title: 'Return Request Submitted',
    message: `Your return request for order #${order.orderId} has been received and is being processed.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(200).json(new ApiResponse(200, order, 'Return request submitted successfully.'));
});

// @desc    Cancel Order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to cancel this order');
  }

  if (['Shipped', 'Out for Delivery', 'Delivered', 'Return Requested', 'Returned', 'Cancelled'].includes(order.status)) {
    throw new ApiError(400, `Cannot cancel order in state '${order.status}'`);
  }

  order.status = 'Cancelled';
  order.statusHistory.push({
    status: 'Cancelled',
    timestamp: new Date(),
    note: 'Order cancelled by user.'
  });

  await order.save();

  // Restore inventory stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  res.status(200).json(new ApiResponse(200, order, 'Order cancelled successfully and stock restored'));
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private/Admin
const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 15;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        orders,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) }
      },
      'All orders retrieved for admin'
    )
  );
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  getAllOrdersAdmin
};
