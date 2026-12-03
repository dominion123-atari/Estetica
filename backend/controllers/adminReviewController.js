const reviewModel = require('../models/reviewModel');

// Get all reviews
exports.getAllReviews = async (req, res) => {
    try {
        const reviews = await reviewModel.getAllReviews();

        return res.status(200).json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error('Error fetching reviews:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch reviews.'
        });
    }
};

// Get pending reviews
exports.getPendingReviews = async (req, res) => {
    try {
        const reviews = await reviewModel.getPendingReviews();

        return res.status(200).json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error('Error fetching pending reviews:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch pending reviews.'
        });
    }
};

// Filter reviews by status
exports.getReviewsByStatus = async (req, res) => {
    try {
        const { status } = req.params;

        const allowedStatuses = ['pending', 'approved', 'rejected'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review status.'
            });
        }

        const reviews = await reviewModel.getReviewsByStatus(status);

        return res.status(200).json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error('Error filtering reviews:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to filter reviews.'
        });
    }
};

// Approve or reject a review
exports.updateReviewStatus = async (req, res) => {
    try {
        const reviewId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(reviewId) || reviewId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review ID.'
            });
        }

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be approved or rejected.'
            });
        }

        const updated = await reviewModel.updateReviewStatus(reviewId, status);

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Review not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Review ${status} successfully.`
        });

    } catch (error) {
        console.error('Error updating review status:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update review status.'
        });
    }
};

// Display admin reviews page
exports.showReviewsPage = async (req, res) => {
    try {
        const status = req.query.status || 'all';

        let reviews;

        if (status === 'all') {
            reviews = await reviewModel.getAllReviews();
        } else {
            reviews = await reviewModel.getReviewsByStatus(status);
        }

        return res.render('pages/admin/reviews', {
            reviews,
            selectedStatus: status,
            error: null,
            success: null
        });

    } catch (error) {
        console.error('Error displaying reviews:', error.message);

        return res.status(500).send('Unable to load reviews.');
    }
};