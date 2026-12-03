const express = require('express');

const router = express.Router();

const productPageController = require('../controllers/productPageController');

router.get('/products', productPageController.showProductsPage);

router.get('/products/:productId', productPageController.showProductDetailsPage);

module.exports = router;