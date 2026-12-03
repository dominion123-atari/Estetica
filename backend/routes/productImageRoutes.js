const express = require('express');
const router = express.Router();

const productImageController = require('../controllers/productImageController');
const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

// Public route: Get images for a product
router.get(
'/:productId/images',
productImageController.getImagesByProductId
);

// Admin-only route: Add an image to a product
router.post(
'/:productId/images',
isAuthenticated,
isAdmin,
productImageController.addProductImage
);

// Admin-only route: Delete a product image
router.delete(
'/images/:id',
isAuthenticated,
isAdmin,
productImageController.deleteProductImage
);

// Admin-only route: Set the primary image
router.put(
'/:productId/images/:imageId/primary',
isAuthenticated,
isAdmin,
productImageController.setPrimaryImage
);

module.exports = router;
