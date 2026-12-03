const { pool } = require('../config/db');

// Create a customer review
async function createReview(review) {
    const {
        user_id,
        product_id,
        rating,
        title,
        comment
    } = review;

    const [result] = await pool.execute(
        `INSERT INTO product_reviews (
            user_id,
            product_id,
            rating,
            title,
            comment
        ) VALUES (?, ?, ?, ?, ?)`,
        [
            user_id,
            product_id,
            rating,
            title || null,
            comment
        ]
    );

    return result.insertId;
}

// Get approved reviews for a particular product
async function getReviewsByProductId(productId) {
    const [rows] = await pool.execute(
        `SELECT
            r.id,
            r.product_id,
            r.rating,
            r.title,
            r.comment,
            r.created_at,
            u.first_name,
            u.last_name
         FROM product_reviews AS r
         INNER JOIN users AS u ON r.user_id = u.id
         WHERE r.product_id = ?
         AND r.status = 'approved'
         ORDER BY r.created_at DESC`,
        [productId]
    );

    return rows;
}

// Check whether a user has reviewed a product
async function getReviewByUserAndProduct(userId, productId) {
    const [rows] = await pool.execute(
        `SELECT
            id,
            user_id,
            product_id,
            rating,
            title,
            comment,
            status,
            created_at
         FROM product_reviews
         WHERE user_id = ?
         AND product_id = ?
         LIMIT 1`,
        [userId, productId]
    );

    return rows[0] || null;
}

// Delete a review belonging to a specific customer
async function deleteReview(reviewId, userId) {
    const [result] = await pool.execute(
        `DELETE FROM product_reviews
         WHERE id = ?
         AND user_id = ?`,
        [reviewId, userId]
    );

    return result.affectedRows > 0;
}

// Get all reviews for admin management
async function getAllReviews() {
    const [rows] = await pool.execute(
        `SELECT
            r.id,
            r.user_id,
            r.product_id,
            r.rating,
            r.title,
            r.comment,
            r.status,
            r.created_at,
            CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
            u.email AS customer_email,
            p.name AS product_name
         FROM product_reviews AS r
         INNER JOIN users AS u ON r.user_id = u.id
         INNER JOIN products AS p ON r.product_id = p.id
         ORDER BY r.created_at DESC`
    );

    return rows;
}

// Get reviews by moderation status
async function getReviewsByStatus(status) {
    const allowedStatuses = ['pending', 'approved', 'rejected'];

    if (!allowedStatuses.includes(status)) {
        throw new Error('Invalid review status.');
    }

    const [rows] = await pool.execute(
        `SELECT
            r.id,
            r.user_id,
            r.product_id,
            r.rating,
            r.title,
            r.comment,
            r.status,
            r.created_at,
            CONCAT(u.first_name, ' ', u.last_name) AS customer_name,
            u.email AS customer_email,
            p.name AS product_name
         FROM product_reviews AS r
         INNER JOIN users AS u ON r.user_id = u.id
         INNER JOIN products AS p ON r.product_id = p.id
         WHERE r.status = ?
         ORDER BY r.created_at DESC`,
        [status]
    );

    return rows;
}

// Get pending reviews
async function getPendingReviews() {
    return getReviewsByStatus('pending');
}

// Approve or reject a review
async function updateReviewStatus(reviewId, status) {
    const allowedStatuses = ['approved', 'rejected'];

    if (!allowedStatuses.includes(status)) {
        throw new Error('Invalid review status.');
    }

    const [result] = await pool.execute(
        `UPDATE product_reviews
         SET status = ?
         WHERE id = ?`,
        [status, reviewId]
    );

    return result.affectedRows > 0;
}

module.exports = {
    createReview,
    getReviewsByProductId,
    getReviewByUserAndProduct,
    deleteReview,
    getAllReviews,
    getReviewsByStatus,
    getPendingReviews,
    updateReviewStatus
};