const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const { pool } = require('../config/db');

// Create an order
async function createOrder(req, res) {
    try {
        const userId = req.session.user.id;
        const addressId = Number(req.body.addressId);

        if (!Number.isInteger(addressId) || addressId < 1) {
            return res.redirect('/checkout?error=invalid-address');
        }

        // Retrieve customer's address
        const [addresses] = await pool.execute(
            `SELECT *
             FROM addresses
             WHERE id = ? AND user_id = ?`,
            [addressId, userId]
        );

        if (addresses.length === 0) {
            return res.redirect('/checkout?error=invalid-address');
        }

        const address = addresses[0];

        // Retrieve customer's cart
        const cart = await cartModel.getOrCreateCart(userId);
        const items = await cartModel.getCartItems(cart.id);

        if (items.length === 0) {
            return res.redirect('/cart?error=empty-cart');
        }

        // Calculate subtotal
        const subtotal = Number(
            items.reduce(
                (total, item) =>
                    total + Number(item.unit_price) * Number(item.quantity),
                0
            ).toFixed(2)
        );

        const shippingFee = 0;
        const discountAmount = 0;
        const totalAmount = subtotal + shippingFee - discountAmount;

        const orderNumber =
            `EST-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

        const orderData = {
            user_id: userId,
            order_number: orderNumber,
            subtotal,
            shipping_fee: shippingFee,
            discount_amount: discountAmount,
            total_amount: totalAmount,
            currency: 'NGN',
            recipient_name: address.recipient_name,
            recipient_phone: address.phone,
            shipping_address_line1: address.address_line1,
            shipping_address_line2: address.address_line2,
            shipping_city: address.city,
            shipping_state: address.state,
            shipping_postal_code: address.postal_code,
            shipping_country: address.country,
            notes: null
        };

        // Save order, order items and clear cart transactionally
        const orderId = await orderModel.createOrderWithItems(
            orderData,
            items,
            cart.id
        );

        // Redirect after successful order creation
        return res.redirect(`/orders/confirmation/${orderId}`);

    } catch (error) {
        console.error('Error creating order:', error);

        return res.redirect('/checkout?error=order-failed');
    }
}

// Get logged-in customer's orders
async function getMyOrders(req, res) {
try {
const userId = req.session.user.id;

    const orders = await orderModel.getOrdersByUserId(userId);

    return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });

} catch (error) {
    console.error('Error retrieving customer orders:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve orders.'
    });
}
}

// Get one order belonging to the logged-in customer
async function getOrderById(req, res) {
try {
const userId = req.session.user.id;
const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order ID.'
        });
    }

    const order = await orderModel.getOrderById(orderId, userId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Order not found.'
        });
    }

    return res.status(200).json({
        success: true,
        data: order
    });

} catch (error) {
    console.error('Error retrieving order:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve order.'
    });
}
}

// Get all orders (admin only)
async function getAllOrders(req, res) {
try {
const orders = await orderModel.getAllOrders();

    return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });

} catch (error) {
    console.error('Error retrieving all orders:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve orders.'
    });
}
}

// Update order status (admin only)
async function updateOrderStatus(req, res) {
try {
const orderId = Number(req.params.id);
const { status } = req.body;

    if (!Number.isInteger(orderId) || orderId < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order ID.'
        });
    }

    const allowedStatuses = [
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded'
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order status.'
        });
    }

    const updated = await orderModel.updateOrderStatus(
        orderId,
        status
    );

    if (!updated) {
        return res.status(404).json({
            success: false,
            message: 'Order not found or status unchanged.'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Order status updated successfully.'
    });

} catch (error) {
    console.error('Error updating order status:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to update order status.'
    });
}
}

async function showOrderConfirmation(req, res) {
    try {
        const userId = req.session.user.id;
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId < 1) {
            return res.redirect('/customer/dashboard');
        }

        const order = await orderModel.getOrderById(orderId, userId);

        if (!order) {
            return res.redirect('/customer/dashboard');
        }

        // Retrieve purchased items
        const items = await getOrderItems(orderId);

        return res.render('pages/order-confirmation', {
            order,
            items
        });

    } catch (error) {
        console.error('Error loading order confirmation:', error);

        return res.redirect('/customer/dashboard');
    }
}

async function getOrderItems(orderId) {
    const [rows] = await pool.execute(
        `SELECT *
         FROM order_items
         WHERE order_id = ?`,
        [orderId]
    );

    return rows;
}

async function showMyOrdersPage(req, res) {
    try {
        const userId = req.session.user.id;

        const orders = await orderModel.getOrdersByUserId(userId);

        return res.render('pages/myOrders', {
            orders,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Customer orders page error:', error);

        return res.status(500).send('Unable to load your orders.');
    }
}

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    showOrderConfirmation,
    getOrderItems,
    showMyOrdersPage
};
