const { pool } = require('../config/db');

async function addOrderItem(item) {
const {
order_id,
product_id,
product_name,
product_sku,
quantity,
unit_price,
line_total
} = item;

const [result] = await pool.execute(
    `INSERT INTO order_items
    (order_id, product_id, product_name, product_sku,
     quantity, unit_price, line_total)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
        order_id,
        product_id || null,
        product_name,
        product_sku || null,
        quantity,
        unit_price,
        line_total
    ]
);

return result.insertId;


}

async function getOrderItems(orderId) {
const [rows] = await pool.execute(
'SELECT * FROM order_items WHERE order_id = ?',
[orderId]
);

return rows;
}

module.exports = {
addOrderItem,
getOrderItems
};
