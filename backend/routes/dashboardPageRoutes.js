const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');

const {
    isAuthenticated,
    isAdmin,
    isCustomer
} = require('../middleware/userMiddleware');

// Admin dashboard
router.get(
    '/admin/dashboard',
    isAuthenticated,
    isAdmin,
    dashboardController.showAdminDashboard
);

// Customer dashboard
router.get(
    '/customer/dashboard',
    isAuthenticated,
    isCustomer,
    dashboardController.showCustomerDashboard
);

module.exports = router;