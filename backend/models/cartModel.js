const { pool } = require('../config/db');

// Get the user's active cart
async function getActiveCart(userId) {
    const [rows] = await pool.execute(
        `SELECT *
         FROM carts
         WHERE user_id = ? AND status = 'active'
         LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
}

// Create a new cart
async function createCart(userId) {
    const [result] = await pool.execute(
        "INSERT INTO carts (user_id, status) VALUES (?, 'active')",
        [userId]
    );

    return result.insertId;
}

// Get an existing cart or create one
async function getOrCreateCart(userId) {
    const existingCart = await getActiveCart(userId);

    if (existingCart) {
        return existingCart;
    }

    const cartId = await createCart(userId);

    return {
        id: cartId,
        user_id: userId,
        status: 'active'
    };
}

// Clear all items from a cart
async function clearCart(cartId) {
    const [result] = await pool.execute(
        'DELETE FROM cart_items WHERE cart_id = ?',
        [cartId]
    );

    return result.affectedRows;
}

// Get all items in a cart
async function getCartItems(cartId) {
    const [rows] = await pool.execute(
        `SELECT
            ci.id AS cart_item_id,
            ci.cart_id,
            ci.product_id,
            ci.quantity,
            p.name AS product_name,
            p.sku AS product_sku,
            p.price AS unit_price,
            (ci.quantity * p.price) AS line_total
         FROM cart_items ci
         INNER JOIN products p ON ci.product_id = p.id
         WHERE ci.cart_id = ?
         ORDER BY ci.id DESC`,
        [cartId]
    );

    return rows;
}


// Add an item to the cart
async function addItemToCart(cartId, productId, quantity) {
    const connection = await pool.getConnection();

    try {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error('Quantity must be a positive integer.');
        }

        await connection.beginTransaction();

        // Check product status and available stock
        const [products] = await connection.execute(
            `SELECT id, price, stock_quantity
             FROM products
             WHERE id = ? AND status = 'active'
             FOR UPDATE`,
            [productId]
        );

        if (products.length === 0) {
            throw new Error('Product not found or inactive.');
        }

        const product = products[0];

        // Check whether the item already exists in the cart
        const [items] = await connection.execute(
            `SELECT id, quantity
             FROM cart_items
             WHERE cart_id = ? AND product_id = ?
             FOR UPDATE`,
            [cartId, productId]
        );

        const existingItem = items[0];

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        if (newQuantity > product.stock_quantity) {
            throw new Error('Insufficient stock available.');
        }

        let itemId;

        if (existingItem) {
            await connection.execute(
                `UPDATE cart_items
                 SET quantity = ?
                 WHERE id = ?`,
                [newQuantity, existingItem.id]
            );

            itemId = existingItem.id;
        } else {
            const [result] = await connection.execute(
                `INSERT INTO cart_items
                    (cart_id, product_id, quantity)
                 VALUES (?, ?, ?)`,
                [cartId, productId, quantity]
            );

            itemId = result.insertId;
        }

        await connection.commit();

        return {
            id: itemId,
            cart_id: cartId,
            product_id: productId,
            quantity: newQuantity,
            unit_price: Number(product.price),
            line_total: Number(product.price) * newQuantity
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}

// Update an existing cart item's quantity
// Update an existing cart item's quantity
async function updateCartItem(cartId, productId, quantity) {
    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
        if (!Number.isInteger(quantity) || quantity < 1) {
            throw new Error('Quantity must be a positive integer.');
        }

        await connection.beginTransaction();
        transactionStarted = true;

        // Check product availability
        const [products] = await connection.execute(
            `SELECT id, price, stock_quantity
             FROM products
             WHERE id = ? AND status = 'active'
             FOR UPDATE`,
            [productId]
        );

        if (products.length === 0) {
            throw new Error('Product not found or inactive.');
        }

        const product = products[0];

        // Confirm item exists in the cart
        const [items] = await connection.execute(
            `SELECT id
             FROM cart_items
             WHERE cart_id = ? AND product_id = ?
             FOR UPDATE`,
            [cartId, productId]
        );

        if (items.length === 0) {
            throw new Error('Item not found in this cart.');
        }

        // Check available stock
        if (quantity > product.stock_quantity) {
            throw new Error('Insufficient stock available.');
        }

        // Update quantity
        await connection.execute(
            `UPDATE cart_items
             SET quantity = ?
             WHERE cart_id = ? AND product_id = ?`,
            [quantity, cartId, productId]
        );

        await connection.commit();
        transactionStarted = false;

        return {
            cart_id: cartId,
            product_id: productId,
            quantity,
            unit_price: Number(product.price),
            line_total: Number(product.price) * quantity
        };

    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }

        throw error;

    } finally {
        connection.release();
    }
}

// Remove an item from the cart
async function removeCartItem(cartId, productId) {
    const [result] = await pool.execute(
        `DELETE FROM cart_items
         WHERE cart_id = ? AND product_id = ?`,
        [cartId, productId]
    );

    return result.affectedRows > 0;
}

// Get total quantity of items in a user's active cart
async function getCartCount(userId) {
    const [rows] = await pool.execute(
        `SELECT COALESCE(SUM(ci.quantity), 0) AS total
         FROM carts c
         LEFT JOIN cart_items ci ON c.id = ci.cart_id
         WHERE c.user_id = ? AND c.status = 'active'`,
        [userId]
    );

    return Number(rows[0].total);
}

module.exports = {
    getActiveCart,
    createCart,
    getOrCreateCart,
    clearCart,
    getCartItems,
    addItemToCart,
    removeCartItem,
    updateCartItem,
    getCartCount
};

