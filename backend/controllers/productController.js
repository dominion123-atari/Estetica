const db = require('../config/db');
const productModel = require('../models/productModel');

async function getAllProduct(req, res) {
    try {
        const products = await productModel.getAllProducts();

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error('Error trying to fetch products:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve products.'
        });
    }
}

// Get a single product by ID
async function getProductById(req, res) {
    try {
        const { id } = req.params;

        // Validate the product ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const product = await productModel.getProductById(Number(id));

        // Check whether the product exists
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {
        console.error('Error fetching product:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve product.'
        });
    }
}

// Create a new product
async function createProduct(req, res) {
    try {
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
        } = req.body;

        // Validate required fields
        if (
            !sku ||
            !name ||
            !slug ||
            price === undefined ||
            price === null ||
            price === ''
        ) {
            return res.status(400).json({
                success: false,
                message: 'SKU, name, slug, and price are required.'
            });
        }

        // Validate price
        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a valid, non-negative number.'
            });
        }

        // Prepare product data
        const productData = {
            category_id,
            sku: sku.trim(),
            name: name.trim(),
            slug: slug.trim(),
            description,
            price: Number(price),
            compare_at_price,
            stock_quantity: stock_quantity ?? 0,
            weight_kg,
            status: status || 'draft',
            is_featured: Boolean(is_featured)
        };

        const product = await productModel.createProduct(productData);

        return res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            data: product
        });

    } catch (error) {
        console.error('Error creating product:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'A product with this SKU or slug already exists.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create product.'
        });
    }
}

// Update an existing product
async function updateProducts(req, res) {
    try {
        const { id } = req.params;
        const productData = req.body;

        // Validate product ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Check if the update data was provided
        if (
            !productData ||
            typeof productData !== 'object' ||
            Array.isArray(productData) ||
            Object.keys(productData).length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one field to update.'
            });
        }

        // Update the product
        const updated = await productModel.updateProduct(
            Number(id),
            productData
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Product not found or no changes were made.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully.'
        });

    } catch (error) {
        console.error('Error updating product:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'The SKU or slug is already in use.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update product.'
        });
    }
}

// Archive a product
async function deleteProducts(req, res) {
    try {
        const { id } = req.params;

        // Validate product ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Archive the product
        const deleted = await productModel.deleteProduct(Number(id));

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Product not found or already archived.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product archived successfully.'
        });

    } catch (error) {
        console.error('Error archiving product:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to archive product.'
        });
    }
}

module.exports = {
    getAllProduct,
    getProductById,
    createProduct,
    updateProducts,
    deleteProducts
};