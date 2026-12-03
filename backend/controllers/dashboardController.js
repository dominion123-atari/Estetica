const dashboardModel = require('../models/dashboardModel');
const orderModel = require('../models/orderModel');
const addressModel = require('../models/addressModel');
const userModel = require('../models/userModel');

async function getDashboardStats(req, res) {
    try {
        const stats = await dashboardModel.getDashboardStats();

        return res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Error retrieving dashboard statistics:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve dashboard statistics.'
        });
    }
}

async function showAdminDashboard(req, res) {
    try {
        const stats = await dashboardModel.getDashboardStats();

        return res.render('pages/admin/dashboard', {
            stats,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Admin dashboard error:', error.message);
        return res.status(500).send('Unable to load admin dashboard.');
    }
}


async function showCustomerDashboard(req, res) {
    try {
        const userId = req.session.user.id;

        const [stats, orders, addresses, customer] = await Promise.all([
            dashboardModel.getCustomerDashboardStats(userId),
            orderModel.getOrdersByUserId(userId),
            addressModel.getAddressesByUserId(userId),
            userModel.findUserById(userId)
        ]);

        if (!customer) {
            return res.redirect('/login');
        }

        return res.render('pages/customer/dashboard', {
            stats,
            orders: orders.slice(0, 5),
            addresses,
            currentUser: customer
        });

    } catch (error) {
        console.error('Customer dashboard error:', error.message);
        return res.status(500).send('Unable to load customer dashboard.');
    }
}


module.exports = {
    getDashboardStats,
    showAdminDashboard,
    showCustomerDashboard
};