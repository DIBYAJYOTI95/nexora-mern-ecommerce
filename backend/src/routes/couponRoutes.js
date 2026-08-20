const express = require('express');
const router = express.Router();
const { getCoupons, createCoupon, deleteCoupon } = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect, admin);
router.get('/', getCoupons);
router.post('/', createCoupon);
router.delete('/:id', deleteCoupon);

module.exports = router;
