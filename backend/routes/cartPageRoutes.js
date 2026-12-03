const express = require('express');
const router = express.Router();

const cartPageController = require('../controllers/cartPageController');
const { isAuthenticated } = require('../middleware/userMiddleware');

router.get('/cart', isAuthenticated, cartPageController.showCartPage);

router.post(
    '/cart/items',
    isAuthenticated,
    cartPageController.addToCartPage
);

router.post(
    '/cart/items/update',
    isAuthenticated,
    cartPageController.updateCartItemPage
);

router.post(
    '/cart/items/:productId/remove',
    isAuthenticated,
    cartPageController.removeCartItemPage
);

module.exports = router;