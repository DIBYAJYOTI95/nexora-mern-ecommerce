const mongoose = require('mongoose');

const orderStatusFlow = {
  Processing: ['Confirmed', 'Cancelled'],
  Confirmed: ['Packed', 'Cancelled'],
  Packed: ['Shipped', 'Cancelled'],
  Shipped: ['Out for Delivery'],
  'Out for Delivery': ['Delivered'],
  Delivered: ['Return Requested'],
  'Return Requested': ['Returned'],
  Returned: [],
  Cancelled: []
};

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      required: true,
      default: () => 'NEX-' + Math.floor(100000 + Math.random() * 900000)
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true, default: 'India' }
    },
    paymentInfo: {
      id: { type: String },
      status: { type: String, default: 'Paid' },
      method: { type: String, default: 'Stripe' },
      transactionDate: { type: Date, default: Date.now }
    },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Requested', 'Returned'],
      default: 'Processing'
    },
    returnInfo: {
      reason: { type: String },
      comments: { type: String },
      requestedAt: { type: Date },
      refundStatus: { type: String, enum: ['Pending', 'Approved', 'Refunded'], default: 'Pending' }
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String }
      }
    ]
  },
  { timestamps: true }
);

orderSchema.methods.canTransitionTo = function (nextStatus) {
  const allowedTransitions = orderStatusFlow[this.status] || [];
  return allowedTransitions.includes(nextStatus);
};

module.exports = mongoose.model('Order', orderSchema);
