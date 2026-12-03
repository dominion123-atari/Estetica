const orderModel = require('../models/orderModel');

// Display all customer orders
async function showOrders(req, res) {
    try {
        const orders = await orderModel.getAllOrders();

        return res.render('pages/admin/orders', {
            orders,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Admin orders error:', error.message);

        return res.status(500).send('Unable to load orders.');
    }
}

// Display details of a single customer order
async function showOrderDetails(req, res) {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId < 1) {
            return res.status(400).send('Invalid order ID.');
        }

        const order = await orderModel.getAdminOrderById(orderId);

        if (!order) {
            return res.status(404).send('Order not found.');
        }

        return res.render('pages/admin/orderDetails', {
            order,
            currentUser: req.session.user,
            success: req.query.success,
            error: req.query.error
        });

    } catch (error) {
        console.error('Admin order details error:', error);

        return res.status(500).send('Unable to load order details.');
    }
}

// Update customer order status
async function updateOrderStatus(req, res) {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(orderId) || orderId < 1) {
            return res.status(400).send('Invalid order ID.');
        }

        await orderModel.updateOrderStatus(orderId, status);

        return res.redirect(`/admin/orders/${orderId}?success=status-updated`);

    } catch (error) {
        console.error('Order status update error:', error.message);

        return res.redirect(`/admin/orders/${req.params.id}?error=status-update-failed`);
    }
}

module.exports = {
    showOrders,
    showOrderDetails,
    updateOrderStatus
};