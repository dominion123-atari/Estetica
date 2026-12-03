const orderModel = require('../models/orderModel');

// Display customer's order history
async function showMyOrders(req, res) {
    try {
        const userId = req.session.user.id;

        console.log('Logged-in user ID:', userId);

        const orders = await orderModel.getOrdersByUserId(userId);

        console.log('Orders retrieved:', orders);

        return res.render('pages/orders', {
            orders
        });

    } catch (error) {
        console.error('ORDER PAGE ERROR:', error);

        return res.status(500).send('Unable to load orders. Check your terminal.');
    }
}

module.exports = {
    showMyOrders
};