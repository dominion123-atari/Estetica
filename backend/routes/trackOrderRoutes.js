const express = require('express');
const router = express.Router();

const trackOrderController = require('../controllers/trackOrderController');

const { isAuthenticated, isCustomer } = require('../middleware/userMiddleware');

router.get(
    '/orders/track',
    isAuthenticated,
    isCustomer,
    trackOrderController.showTrackOrderPage
);

router.post(
    '/orders/track',
    isAuthenticated,
    isCustomer,
    trackOrderController.trackOrder
);

module.exports = router;