const express = require('express');
const router = express.Router();

const adminCustomerController = require('../controllers/adminCustomerController');

const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

router.get(
    '/admin/customers',
    isAuthenticated,
    isAdmin,
    adminCustomerController.showCustomers
);

router.get(
    '/admin/customers/:id',
    isAuthenticated,
    isAdmin,
    adminCustomerController.showCustomerDetails
);

router.post(
    '/admin/customers/:id/status',
    isAuthenticated,
    isAdmin,
    adminCustomerController.updateCustomerStatus
);

module.exports = router;