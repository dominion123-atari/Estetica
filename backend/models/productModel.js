const { pool } = require('../config/db');

async function getAllProducts() {
    const [rows] = await pool.execute(
        `SELECT p.*, c.name AS category_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.status = 'active'
         ORDER BY p.created_at DESC`
    );


    return rows;


}

async function getProductById(id) {
    const [rows] = await pool.execute(
        `SELECT p.*, c.name AS category_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.id = ?
         LIMIT 1`,
        [id]
    );


    return rows[0] || null;


}

async function createProduct(product) {
    const {
        category_id,
        sku,
        name,
        slug,
        description,
        price,
        compare_at_price,
        stock_quantity,
        weight_kg,
        status,
        is_featured
    } = product;


    const [result] = await pool.execute(
        `INSERT INTO products
    (category_id, sku, name, slug, description, price,
     compare_at_price, stock_quantity, weight_kg, status, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            category_id || null,
            sku,
            name,
            slug,
            description || null,
            price,
            compare_at_price || null,
            stock_quantity ?? 0,
            weight_kg || null,
            status || 'draft',
            is_featured ? 1 : 0
        ]
    );

    return getProductById(result.insertId);


}

// update product 
async function updateProduct(id, product) {
    const fields = Object.entries(product);

    if (fields.length === 0) {
        return false;
    }

    const allowedFields = [
        'category_id',
        'sku',
        'name',
        'slug',
        'description',
        'price',
        'compare_at_price',
        'stock_quantity',
        'weight_kg',
        'status',
        'is_featured'
    ];

    const updates = [];
    const values = [];

    for (const [key, value] of fields) {
        if (allowedFields.includes(key)) {
            updates.push(`${key} = ?`);
            values.push(value);
        }
    }

    if (updates.length === 0) {
        return false;
    }

    values.push(id);

    const [result] = await pool.execute(
        `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
        values
    );

    return result.affectedRows > 0;
}


async function deleteProduct(id) {
    const [result] = await pool.execute(
        "UPDATE products SET status = 'archived' WHERE id = ?",
        [id]
    );


    return result.affectedRows > 0;
}
async function getAllProductsForAdmin() {
    const [rows] = await pool.execute(
        `SELECT 
            p.*,
            c.name AS category_name,
            pi.image_url AS primary_image
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         LEFT JOIN product_images pi 
            ON pi.product_id = p.id AND pi.is_primary = 1
         ORDER BY p.created_at DESC`
    );

    return rows;
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProductsForAdmin
};
