const { pool } = require('../config/db');

// Create a new order
async function createOrder(order) {
    const {
        user_id,
        order_number,
        subtotal,
        shipping_fee,
        discount_amount,
        total_amount,
        currency,
        recipient_name,
        recipient_phone,
        shipping_address_line1,
        shipping_address_line2,
        shipping_city,
        shipping_state,
        shipping_postal_code,
        shipping_country,
        notes
    } = order;

    const [result] = await pool.execute(
        `INSERT INTO orders
        (
            user_id,
            order_number,
            subtotal,
            shipping_fee,
            discount_amount,
            total_amount,
            currency,
            recipient_name,
            recipient_phone,
            shipping_address_line1,
            shipping_address_line2,
            shipping_city,
            shipping_state,
            shipping_postal_code,
            shipping_country,
            notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            order_number,
            subtotal,
            shipping_fee,
            discount_amount ?? 0,
            total_amount,
            currency || 'NGN',
            recipient_name,
            recipient_phone,
            shipping_address_line1,
            shipping_address_line2 || null,
            shipping_city,
            shipping_state,
            shipping_postal_code || null,
            shipping_country,
            notes || null
        ]
    );

    return result.insertId;
}

// Get a specific order belonging to a customer
async function getOrderById(id, userId) {
    const [rows] = await pool.execute(
        `SELECT *
         FROM orders
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [id, userId]
    );

    return rows[0] || null;
}

// Get all orders belonging to a customer
async function getOrdersByUserId(userId) {
    const [rows] = await pool.execute(
        `SELECT *
         FROM orders
         WHERE user_id = ?
         ORDER BY placed_at DESC`,
        [userId]
    );

    return rows;
}

// Update order status
async function updateOrderStatus(id, status) {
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
        throw new Error('Invalid order status.');
    }

    const [result] = await pool.execute(
        'UPDATE orders SET status = ? WHERE id = ?',
        [status, id]
    );

    return result.affectedRows > 0;
}

// Get all orders (admin only)
async function getAllOrders() {
    const [rows] = await pool.execute(
        `SELECT
            o.*,
            u.first_name,
            u.last_name,
            u.email
         FROM orders o
         INNER JOIN users u ON o.user_id = u.id
         ORDER BY o.placed_at DESC`
    );

    return rows;
}

// Create order items
async function createOrderItems(orderId, items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Order items must be a non-empty array.');
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        for (const item of items) {
            const {
                product_id,
                product_name,
                product_sku,
                quantity,
                unit_price
            } = item;

            if (
                !Number.isInteger(Number(quantity)) ||
                Number(quantity) < 1 ||
                !Number.isFinite(Number(unit_price)) ||
                Number(unit_price) < 0
            ) {
                throw new Error('Invalid order item quantity or price.');
            }

            const lineTotal = Number(
                (Number(quantity) * Number(unit_price)).toFixed(2)
            );

            await connection.execute(
                `INSERT INTO order_items
                (
                    order_id,
                    product_id,
                    product_name,
                    product_sku,
                    quantity,
                    unit_price,
                    line_total
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    product_id,
                    product_name,
                    product_sku,
                    Number(quantity),
                    Number(unit_price),
                    lineTotal
                ]
            );
        }

        await connection.commit();

        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function createOrderWithItems(order, items, cartId) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Order items must be a non-empty array.');
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const {
            user_id,
            order_number,
            subtotal,
            shipping_fee,
            discount_amount,
            total_amount,
            currency,
            recipient_name,
            recipient_phone,
            shipping_address_line1,
            shipping_address_line2,
            shipping_city,
            shipping_state,
            shipping_postal_code,
            shipping_country,
            notes
        } = order;

        // 1. Save the order
        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (
                user_id, order_number, subtotal, shipping_fee,
                discount_amount, total_amount, currency,
                recipient_name,
                recipient_phone,
                shipping_address_line1,
                shipping_address_line2, shipping_city, shipping_state,
                shipping_postal_code, shipping_country, notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                order_number,
                subtotal,
                shipping_fee,
                discount_amount ?? 0,
                total_amount,
                currency || 'NGN',
                recipient_name,
                recipient_phone,
                shipping_address_line1,
                shipping_address_line2 || null,
                shipping_city,
                shipping_state,
                shipping_postal_code || null,
                shipping_country,
                notes || null
            ]
        );

        const orderId = orderResult.insertId;

        // 2. Save order items
        for (const item of items) {
            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unit_price);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                !Number.isFinite(unitPrice) ||
                unitPrice < 0
            ) {
                throw new Error('Invalid order item quantity or price.');
            }

            const lineTotal = Number(
                (quantity * unitPrice).toFixed(2)
            );

            await connection.execute(
                `INSERT INTO order_items
                (
                    order_id, product_id, product_name,
                    product_sku, quantity, unit_price, line_total
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.product_name,
                    item.product_sku || null,
                    quantity,
                    unitPrice,
                    lineTotal
                ]
            );
        }

        // 3. Clear cart only within this transaction
        await connection.execute(
            'DELETE FROM cart_items WHERE cart_id = ?',
            [cartId]
        );

        // 4. Commit everything
        await connection.commit();

        return orderId;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

async function getAdminOrderById(orderId) {
    const [orders] = await pool.execute(
        `SELECT 
            o.*,
            u.first_name,
            u.last_name,
            u.email
         FROM orders o
         JOIN users u ON o.user_id = u.id
         WHERE o.id = ?
         LIMIT 1`,
        [orderId]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await pool.execute(
        `SELECT *
         FROM order_items
         WHERE order_id = ?
         ORDER BY id ASC`,
        [orderId]
    );

    return {
        ...orders[0],
        items
    };
}

async function trackCustomerOrder(orderNumber, userId) {
    const [orders] = await pool.execute(
        `SELECT *
         FROM orders
         WHERE order_number = ? AND user_id = ?
         LIMIT 1`,
        [orderNumber, userId]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await pool.execute(
        `SELECT *
         FROM order_items
         WHERE order_id = ?
         ORDER BY id ASC`,
        [orders[0].id]
    );

    return {
        ...orders[0],
        items
    };
}

module.exports = {
    createOrder,
    createOrderItems,
    getOrderById,
    getAdminOrderById,
    getOrdersByUserId,
    updateOrderStatus,
    getAllOrders,
    createOrderWithItems,
    trackCustomerOrder
};
