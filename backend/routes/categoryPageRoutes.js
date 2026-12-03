const express = require('express');

const router = express.Router();

const categoryPageController = require('../controllers/categoryPageController');

router.get(
    '/categories',
    categoryPageController.showCategoriesPage
);

module.exports = router;