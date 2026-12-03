const express = require('express');
const router = express.Router();

const adminReviewController = require('../controllers/adminReviewController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/userMiddleware');

// Display admin reviews page
router.get(
    '/admin/reviews',
    isAuthenticated,
    isAdmin,
    adminReviewController.showReviewsPage
);

module.exports = router;