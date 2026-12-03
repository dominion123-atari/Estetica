const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/reviewController');

const {
    isAuthenticated,
    isCustomer
} = require('../middleware/userMiddleware');

// Submit a product review
router.post(
    '/products/:productId',
    isAuthenticated,
    isCustomer,
    reviewController.createReview
);

// Delete the logged-in customer's own review
router.delete(
    '/:reviewId',
    isAuthenticated,
    isCustomer,
    reviewController.deleteMyReview
);

module.exports = router;