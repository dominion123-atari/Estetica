const productImageModel = require('../models/productImageModel');

// Get images belonging to a specific product
async function getImagesByProductId(req, res) {
    try {
        const productId = Number(req.params.productId);

        // Validate product ID
        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Retrieve product images
        const images = await productImageModel.getImagesByProductId(productId);

        return res.status(200).json({
            success: true,
            count: images.length,
            data: images
        });

    } catch (error) {
        console.error('Error fetching product images:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve product images.'
        });
    }
}

//Add Product Image
async function addProductImage(req, res) {
    try {
        const productId = Number(req.params.productId);
        const { image_url, alt_text, is_primary, sort_order } = req.body;

        // Validate product ID
        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Validate image URL
        if (typeof image_url !== 'string' || !image_url.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Image URL is required.'
            });
        }

        // Prepare image data
        const imageData = {
            product_id: productId,
            image_url: image_url.trim(),
            alt_text,
            is_primary: is_primary === true || is_primary === 1,
            sort_order: sort_order ?? 0
        };

        // Save image through the model
        const imageId = await productImageModel.addProductImage(imageData);

        return res.status(201).json({
            success: true,
            message: 'Product image added successfully.',
            data: {
                id: imageId,
                product_id: productId,
                image_url: imageData.image_url
            }
        });

    } catch (error) {
        console.error('Error adding product image:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to add product image.'
        });
    }
}

async function deleteProductImage(req, res) {
    try {
        const { id } = req.params;

        // Validate image ID
        if (!Number.isInteger(Number(id)) || Number(id) < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid image ID.'
            });
        }

        // Delete the product image
        const deleted = await productImageModel.deleteProductImage(Number(id));

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Product image not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Product image deleted successfully.'
        });

    } catch (error) {
        console.error('Error deleting product image:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete product image.'
        });
    }
}

async function setPrimaryImage(req, res) {
    try {
        const productId = Number(req.params.productId);
        const imageId = Number(req.params.imageId);

        //Validate Product ID
        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            })
        }

        //Validate Product ID
        if (!Number.isInteger(imageId) || imageId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid image ID.'
            })
        }

        // Set the selected image as primary
        await productImageModel.setPrimaryImage(productId, imageId);

        return res.status(200).json({
            success: true,
            message: 'Primary product image updated successfully.'
        });

    } catch (error) {
        console.error('Error setting primary image:', error.message);

        if (error.message === 'Image not found for this product.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to set primary product image.'
        });
    }

}



module.exports = {
    getImagesByProductId,
    addProductImage,
    deleteProductImage,
    setPrimaryImage
};
