const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  getAllOrdersAdmin
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/admin/all', admin, getAllOrdersAdmin);
router.get('/:id', getOrderById);
router.put('/:id/status', admin, updateOrderStatus);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/return', requestReturn);

module.exports = router;
