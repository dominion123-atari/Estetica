const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');
const { isAuthenticated } = require('../middleware/userMiddleware');

// Get the user's cart
router.get('/', isAuthenticated, cartController.getCart);

// Add a product to the cart
router.post('/items', isAuthenticated, cartController.addToCart);

// Update a cart item's quantity
router.patch('/items', isAuthenticated, cartController.updateCartItem);

// Remove a specific product
router.delete('/items/:productId', isAuthenticated, cartController.removeCartItem);

// Clear the entire cart
router.delete('/', isAuthenticated, cartController.clearCart);

module.exports = router;