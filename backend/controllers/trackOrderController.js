const orderModel = require('../models/orderModel');

exports.showTrackOrderPage = (req, res) => {
    res.render('pages/track-order', {
        currentUser: req.session.user,
        order: null,
        error: null
    });
};

exports.trackOrder = async (req, res) => {
    try {
        const { order_number } = req.body;

        if (!order_number || !order_number.trim()) {
            return res.render('pages/track-order', {
                currentUser: req.session.user,
                order: null,
                error: 'Please enter your order number.'
            });
        }

        const order = await orderModel.trackCustomerOrder(
            order_number.trim(),
            req.session.user.id
        );

        if (!order) {
            return res.render('pages/track-order', {
                currentUser: req.session.user,
                order: null,
                error: 'No matching order was found.'
            });
        }

        return res.render('pages/track-order', {
            currentUser: req.session.user,
            order,
            error: null
        });

    } catch (error) {
        console.error('Track order error:', error);

        return res.status(500).send('Unable to track your order.');
    }
};