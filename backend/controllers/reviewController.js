const reviewModel = require('../models/reviewModel');

// Submit a product review
exports.createReview = async (req, res) => {
try {
const userId = req.session.user.id;
const productId = Number(req.params.productId);

    const { rating, title, comment } = req.body;

    // Validate product ID
    if (!Number.isInteger(productId) || productId < 1) {
        return res.redirect('/products');
    }

    // Validate rating
    const reviewRating = Number(rating);

    if (!Number.isInteger(reviewRating) || reviewRating < 1 || reviewRating > 5) {
        return res.redirect(`/products/${productId}?reviewError=rating`);
    }

    // Validate comment
    if (!comment || !comment.trim()) {
        return res.redirect(`/products/${productId}?reviewError=comment`);
    }

    // Check for an existing review
    const existingReview = await reviewModel.getReviewByUserAndProduct(
        userId,
        productId
    );

    if (existingReview) {
        return res.redirect(`/products/${productId}?reviewError=duplicate`);
    }

    // Create review
    await reviewModel.createReview({
        user_id: userId,
        product_id: productId,
        rating: reviewRating,
        title: title ? title.trim() : null,
        comment: comment.trim()
    });

    return res.redirect(`/products/${productId}?reviewSuccess=1`);

} catch (error) {
    console.error('Error submitting review:', error.message);

    return res.redirect('/products');
}
};

// Delete customer's own review
exports.deleteMyReview = async (req, res) => {
try {
const userId = req.session.user.id;
const reviewId = Number(req.params.reviewId);

    if (!Number.isInteger(reviewId) || reviewId < 1) {
        return res.redirect('/customer/dashboard');
    }

    const deleted = await reviewModel.deleteReview(reviewId, userId);

    if (!deleted) {
        return res.redirect('/customer/dashboard?reviewError=notfound');
    }

    return res.redirect('/customer/dashboard?reviewDeleted=1');

} catch (error) {
    console.error('Error deleting review:', error.message);

    return res.redirect('/customer/dashboard');
}

};

// Display approved reviews for a product
exports.getProductReviews = async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const reviews = await reviewModel.getReviewsByProductId(productId);

        return res.status(200).json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error('Error fetching product reviews:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch reviews.'
        });
    }
};
