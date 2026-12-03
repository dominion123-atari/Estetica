const { pool } = require('../config/db');

async function getAllCategories() {
const [rows] = await pool.execute(
'SELECT * FROM categories ORDER BY name ASC'
);

return rows;

}

async function getCategoryById(id) {
const [rows] = await pool.execute(
'SELECT * FROM categories WHERE id = ? LIMIT 1',
[id]
);

return rows[0] || null;

}

async function createCategory(category) {
const { name, slug, description, image_url, parent_id } = category;

const [result] = await pool.execute(
    `INSERT INTO categories
    (name, slug, description, image_url, parent_id)
    VALUES (?, ?, ?, ?, ?)`,
    [
        name,
        slug,
        description || null,
        image_url || null,
        parent_id || null
    ]
);

return getCategoryById(result.insertId);

}

async function updateCategory(id, category) {
const { name, slug, description, image_url, parent_id, status } = category;

const [result] = await pool.execute(
    `UPDATE categories
    SET name = ?, slug = ?, description = ?,
        image_url = ?, parent_id = ?, status = ?
    WHERE id = ?`,
    [
        name,
        slug,
        description || null,
        image_url || null,
        parent_id || null,
        status,
        id
    ]
);

return result.affectedRows > 0;

}

async function deleteCategory(id) {

    // Check whether products are using this category
    const [products] = await pool.execute(
        'SELECT id FROM products WHERE category_id = ? LIMIT 1',
        [id]
    );

    if (products.length > 0) {
        return false;
    }

    // Delete category if it has no associated products
    const [result] = await pool.execute(
        'DELETE FROM categories WHERE id = ?',
        [id]
    );

    return result.affectedRows > 0;
}

async function getActiveCategories() {
    const [rows] = await pool.execute(
        `SELECT *
         FROM categories
         WHERE status = 'active'
         ORDER BY name ASC`
    );

    return rows;
}

module.exports = {
getAllCategories,
getCategoryById,
createCategory,
updateCategory,
deleteCategory,
getActiveCategories
};
