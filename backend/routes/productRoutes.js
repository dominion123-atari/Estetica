const express = require('express');

const router = express.Router();

const productController = require('../controllers/productController');

const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

// Public product routes
router.get('/', productController.getAllProduct);
router.get('/:id', productController.getProductById);

// Admin-only product management routes
router.post('/', isAuthenticated, isAdmin, productController.createProduct);
router.patch('/:id', isAuthenticated, isAdmin, productController.updateProducts);
router.delete('/:id', isAuthenticated, isAdmin, productController.deleteProducts);

module.exports = router;
