const express = require('express');
const router = express.Router();

const adminOrderController = require('../controllers/adminOrderController');
const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

router.get(
    '/admin/orders',
    isAuthenticated,
    isAdmin,
    adminOrderController.showOrders
);

router.get(
    '/admin/orders/:id',
    isAuthenticated,
    isAdmin,
    adminOrderController.showOrderDetails
);

router.post(
    '/admin/orders/:id/status',
    isAuthenticated,
    isAdmin,
    adminOrderController.updateOrderStatus
);

module.exports = router;