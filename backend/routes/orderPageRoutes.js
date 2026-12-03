const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const orderPageController = require('../controllers/orderPageController');

const { isAuthenticated } = require('../middleware/userMiddleware');

// Customer order history
router.get('/orders', isAuthenticated, orderPageController.showMyOrders);

// Order confirmation
router.get(
    '/orders/confirmation/:id',
    isAuthenticated,
    orderController.showOrderConfirmation
);

router.get(
    '/orders',
    isAuthenticated,
    orderController.showMyOrdersPage
);

module.exports = router;