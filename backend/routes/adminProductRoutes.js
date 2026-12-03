const express = require('express');
const router = express.Router();

const adminProductController = require('../controllers/adminProductController');
const upload = require('../middleware/uploadMiddleware');
const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

router.get(
    '/admin/products',
    isAuthenticated,
    isAdmin,
    adminProductController.showProducts
);

router.get(
    '/admin/products/new',
    isAuthenticated,
    isAdmin,
    adminProductController.showAddProductPage
);

router.post(
    '/admin/products',
    isAuthenticated,
    isAdmin,
    upload.single('product_image'),
    adminProductController.createProductPage
);

router.get(
    '/admin/products/:id/edit',
    isAuthenticated,
    isAdmin,
    adminProductController.showEditProductPage
);

router.post(
    '/admin/products/:id/edit',
    isAuthenticated,
    isAdmin,
    upload.single('product_image'),
    adminProductController.updateProductPage
);

router.post(
    '/admin/products/:id/archive',
    isAuthenticated,
    isAdmin,
    adminProductController.archiveProduct
);

module.exports = router;