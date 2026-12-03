const { pool } = require('../config/db');

async function getImagesByProductId(productId) {
const [rows] = await pool.execute(
`SELECT * FROM product_images
         WHERE product_id = ?
         ORDER BY is_primary DESC, sort_order ASC`,
[productId]
);

return rows;

}

async function addProductImage(image) {
const { product_id, image_url, alt_text, is_primary, sort_order } = image;

const [result] = await pool.execute(
    `INSERT INTO product_images
    (product_id, image_url, alt_text, is_primary, sort_order)
    VALUES (?, ?, ?, ?, ?)`,
    [
        product_id,
        image_url,
        alt_text || null,
        is_primary ? 1 : 0,
        sort_order ?? 0
    ]
);

return result.insertId;


}

async function setPrimaryImage(productId, imageId) {
const connection = await pool.getConnection();
try {
    await connection.beginTransaction();

    // Reset all images for this product
    await connection.execute(
        'UPDATE product_images SET is_primary = 0 WHERE product_id = ?',
        [productId]
    );

    // Set the selected image as primary
    const [result] = await connection.execute(
        'UPDATE product_images SET is_primary = 1 WHERE id = ? AND product_id = ?',
        [imageId, productId]
    );

    if (result.affectedRows === 0) {
        throw new Error('Image not found for this product.');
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

//Update Product IMage
async function UpdateProductImage(params) {
    const {image_url, alt_text, is_primary, sort_order, image} = image;

    const [result] = await pool.execute(
        `UPDATE product_images
        SET image_url = ?, alt_text = ?, sort_order = ? WHERE id = ?`
        [
           image_url, 
           alt_text || null,
           sort_order ?? 0
        ]
    )
    return result.affectedRows > 0;
}

async function deleteProductImage(id) {
const [result] = await pool.execute(
'DELETE FROM product_images WHERE id = ?',
[id]
);

return result.affectedRows > 0;

}

module.exports = {
getImagesByProductId,
addProductImage,
deleteProductImage,
setPrimaryImage,
UpdateProductImage
};
