const { pool } = require('../config/db');

async function getCartItems(cartId) {
       const [rows] = await pool.execute(
              `SELECT ci.*, p.name AS product_name,
                p.price AS current_price, p.stock_quantity
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         WHERE ci.cart_id = ?`,
              [cartId]
       );
       return rows;
}

async function addCartItem(cartId, productId, quantity) {
       const [result] = await pool.execute(
              `INSERT INTO cart_items (cart_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
              [cartId, productId, quantity, quantity]
       );
       return result;

}

async function updateCartItem(cartId, productId, quantity) {
       const [result] = await pool.execute(
              `UPDATE cart_items
         SET quantity = ?
         WHERE cart_id = ? AND product_id = ?`,
              [quantity, cartId, productId]
       );

       return result.affectedRows > 0;
}

async function removeCartItem(cartId, productId) {
       const [result] = await pool.execute(
              'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
              [cartId, productId]
       );
       return result.affectedRows > 0;

}

module.exports = {
       getCartItems,
       addCartItem,
       updateCartItem,
       removeCartItem
};
