const express = require('express');
const router = express.Router();

const adminCategoryController = require('../controllers/adminCategoryController');
const { isAuthenticated, isAdmin } = require('../middleware/userMiddleware');

router.get(
    '/admin/categories',
    isAuthenticated,
    isAdmin,
    adminCategoryController.showCategories
);

router.get(
    '/admin/categories/new',
    isAuthenticated,
    isAdmin,
    adminCategoryController.showAddCategoryPage
);

router.post(
    '/admin/categories',
    isAuthenticated,
    isAdmin,
    adminCategoryController.createCategoryPage
);

router.get(
    '/admin/categories/:id/edit',
    isAuthenticated,
    isAdmin,
    adminCategoryController.showEditCategoryPage
);

router.post(
    '/admin/categories/:id/edit',
    isAuthenticated,
    isAdmin,
    adminCategoryController.updateCategoryPage
);

router.post(
    '/admin/categories/:id/delete',
    isAuthenticated,
    isAdmin,
    adminCategoryController.deleteCategoryPage
);

module.exports = router;