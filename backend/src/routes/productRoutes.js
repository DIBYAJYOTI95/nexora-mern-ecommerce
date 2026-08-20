const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductDetails,
  getRecommendations,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/recommendations/user', getRecommendations);
router.get('/', getProducts);
router.get('/:idOrSlug', getProductDetails);
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
