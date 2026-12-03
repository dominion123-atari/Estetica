const { pool } = require('../config/db');

async function getDashboardStats() {
    const [
        [userRows],
        [productRows],
        [categoryRows],
        [orderRows],
        [pendingOrderRows]
    ] = await Promise.all([
        pool.execute("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'"),
        pool.execute("SELECT COUNT(*) AS total FROM products WHERE status = 'active'"),
        pool.execute("SELECT COUNT(*) AS total FROM categories WHERE status = 'active'"),
        pool.execute('SELECT COUNT(*) AS total FROM orders'),
        pool.execute("SELECT COUNT(*) AS total FROM orders WHERE status = 'pending'")
    ]);

    return {
        totalUsers: userRows[0].total,
        totalActiveProducts: productRows[0].total,
        totalActiveCategories: categoryRows[0].total,
        totalOrders: orderRows[0].total,
        pendingOrders: pendingOrderRows[0].total
    };
}

async function getCustomerDashboardStats(userId) {
    const [
        [orderRows],
        [pendingRows],
        [completedRows],
        [addressRows]
    ] = await Promise.all([
        pool.execute(
            'SELECT COUNT(*) AS total FROM orders WHERE user_id = ?',
            [userId]
        ),

        pool.execute(
            "SELECT COUNT(*) AS total FROM orders WHERE user_id = ? AND status = 'pending'",
            [userId]
        ),

        pool.execute(
            "SELECT COUNT(*) AS total FROM orders WHERE user_id = ? AND status = 'delivered'",
            [userId]
        ),

        pool.execute(
            'SELECT COUNT(*) AS total FROM addresses WHERE user_id = ?',
            [userId]
        )
    ]);

    return {
        totalOrders: orderRows[0].total,
        pendingOrders: pendingRows[0].total,
        completedOrders: completedRows[0].total,
        totalAddresses: addressRows[0].total
    };
}

module.exports = {
    getDashboardStats,
    getCustomerDashboardStats
};