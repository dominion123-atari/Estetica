const express = require('express');
const router = express.Router();

const checkoutPageController = require('../controllers/checkoutPageController');
const { isAuthenticated } = require('../middleware/userMiddleware');

// Display checkout page
router.get(
    '/checkout',
    isAuthenticated,
    checkoutPageController.showCheckoutPage
);

module.exports = router;