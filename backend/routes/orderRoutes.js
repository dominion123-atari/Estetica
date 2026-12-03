const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const {isAuthenticated, isAdmin} = require('../middleware/userMiddleware');

// Customer routes

// Create a new order
router.post('/', isAuthenticated, orderController.createOrder);

// Get the logged-in customer's order history
router.get('/', isAuthenticated, orderController.getMyOrders);

// Get a specific order belonging to the logged-in customer
router.get('/:id', isAuthenticated, orderController.getOrderById);

// Admin routes

// Get all orders (admin only)
router.get(
    '/admin/all',
    isAuthenticated,
    isAdmin,
    orderController.getAllOrders
);

// Update order status (admin only)
router.patch(
    '/:id/status',
    isAuthenticated,
    isAdmin,
    orderController.updateOrderStatus
);

router.get(
    '/confirmation/:id',
    isAuthenticated,
    orderController.showOrderConfirmation
);



module.exports = router;
