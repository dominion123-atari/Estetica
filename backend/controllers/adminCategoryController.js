const categoryModel = require('../models/categoryModel');

async function showCategories(req, res) {
    try {
        const categories = await categoryModel.getAllCategories();

        return res.render('pages/admin/category', {
            categories,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Admin categories error:', error.message);
        return res.status(500).send('Unable to load categories.');
    }
}

async function showAddCategoryPage(req, res) {
    try {
        return res.render('pages/admin/addCategory', {
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Add category page error:', error.message);
        return res.status(500).send('Unable to load add category page.');
    }
}

async function createCategoryPage(req, res) {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).send('Category name is required.');
        }

        // Generate slug automatically
        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const categoryData = {
            name: name.trim(),
            slug,
            description: description || null,
            image_url: null,
            parent_id: null
        };

        await categoryModel.createCategory(categoryData);

        return res.redirect('/admin/categories?success=created');

    } catch (error) {
        console.error('Create category error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).send('This category already exists.');
        }

        return res.status(500).send('Unable to create category.');
    }
}

async function showEditCategoryPage(req, res) {
    try {
        const category = await categoryModel.getCategoryById(req.params.id);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        return res.render('pages/admin/editCategory', {
            category,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Edit category page error:', error.message);
        return res.status(500).send('Unable to load edit category page.');
    }
}

async function updateCategoryPage(req, res) {
    try {
        const categoryId = req.params.id;

        const existingCategory = await categoryModel.getCategoryById(categoryId);

        if (!existingCategory) {
            return res.status(404).send('Category not found.');
        }

        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).send('Category name is required.');
        }

        // Generate slug from category name
        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        const categoryData = {
            name: name.trim(),
            slug,
            description: description || null,
            image_url: existingCategory.image_url || null,
            parent_id: existingCategory.parent_id || null,
            status: existingCategory.status || 'active'
        };

        await categoryModel.updateCategory(categoryId, categoryData);

        return res.redirect('/admin/categories?success=updated');

    } catch (error) {
        console.error('Update category error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).send('This category name or slug already exists.');
        }

        return res.status(500).send('Unable to update category.');
    }
}

async function deleteCategoryPage(req, res) {
    try {
        const categoryId = req.params.id;

        const category = await categoryModel.getCategoryById(categoryId);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        const deleted = await categoryModel.deleteCategory(categoryId);

        if (!deleted) {
            return res.redirect('/admin/categories?error=category-in-use');
        }

        return res.redirect('/admin/categories?success=deleted');

    } catch (error) {
        console.error('Delete category error:', error.message);
        return res.status(500).send('Unable to delete category.');
    }
}

module.exports = {
    showCategories,
    showAddCategoryPage,
    createCategoryPage,
    showEditCategoryPage,
    updateCategoryPage,
    deleteCategoryPage
};