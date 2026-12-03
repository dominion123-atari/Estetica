const express = require('express');
const router = express.Router();

const adminReviewController = require('../controllers/adminReviewController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/userMiddleware');

// View all reviews
router.get(
    '/',
    isAuthenticated,
    isAdmin,
    adminReviewController.getAllReviews
);

// View pending reviews
router.get(
    '/pending',
    isAuthenticated,
    isAdmin,
    adminReviewController.getPendingReviews
);

// Filter reviews by status
router.get(
    '/status/:status',
    isAuthenticated,
    isAdmin,
    adminReviewController.getReviewsByStatus
);

// Approve or reject a review
router.patch(
    '/:id/status',
    isAuthenticated,
    isAdmin,
    adminReviewController.updateReviewStatus
);

module.exports = router;