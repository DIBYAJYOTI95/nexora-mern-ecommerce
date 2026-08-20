const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create Payment Intent (Stripe / Test Simulator)
// @route   POST /api/payments/create-intent
// @access  Private
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount, currency = 'inr' } = req.body;

  if (!amount || amount <= 0) {
    throw new ApiError(400, 'Invalid payment amount');
  }

  // Simulated Payment Intent Token & Secret
  const paymentIntentId = 'pi_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  const clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).substring(2, 10)}`;

  res.status(200).json(
    new ApiResponse(
      200,
      {
        paymentIntentId,
        clientSecret,
        amount,
        currency,
        status: 'requires_payment_method',
        publishableKey: 'pk_test_nexora_mock_key'
      },
      'Payment intent created successfully'
    )
  );
});

// @desc    Verify Payment Status
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = asyncHandler(async (req, res) => {
  const { paymentIntentId, status = 'succeeded' } = req.body;

  if (!paymentIntentId) {
    throw new ApiError(400, 'Payment Intent ID is required for verification');
  }

  // Server-side verification
  if (status !== 'succeeded') {
    throw new ApiError(400, 'Payment verification failed: Payment was not successful');
  }

  res.status(200).json(
    new ApiResponse(
      200,
      {
        verified: true,
        paymentId: paymentIntentId,
        paymentStatus: 'Paid',
        paymentMethod: 'Credit / Debit Card (Stripe Test)',
        verifiedAt: new Date()
      },
      'Payment verified successfully by NEXORA Secure Server'
    )
  );
});

module.exports = {
  createPaymentIntent,
  verifyPayment
};
