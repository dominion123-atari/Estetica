const categoryModel = require('../models/categoryModel');

// Get all categories
async function getAllCategories(req, res) {
try {
const categories = await categoryModel.getAllCategories();
    return res.status(200).json({
        success: true,
        count: categories.length,
        data: categories
    });
} catch (error) {
    console.error('Error fetching categories:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve categories.'
    });
}
}

// Get a category by ID
async function getCategoryById(req, res) {
try {
const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID.'
        });
    }

    const category = await categoryModel.getCategoryById(id);

    if (!category) {
        return res.status(404).json({
            success: false,
            message: 'Category not found.'
        });
    }

    return res.status(200).json({
        success: true,
        data: category
    });
} catch (error) {
    console.error('Error fetching category:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve category.'
    });
}
}

// Create a category
async function createCategory(req, res) {
try {
const { name, slug, description, image_url, parent_id } = req.body;
    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof slug !== 'string' ||
        !slug.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: 'Category name and slug are required.'
        });
    }

    const category = await categoryModel.createCategory({
        name: name.trim(),
        slug: slug.trim(),
        description,
        image_url,
        parent_id
    });

    return res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: category
    });
} catch (error) {
    console.error('Error creating category:', error.message);

    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'A category with this slug already exists.'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Failed to create category.'
    });
}
}

// Update a category
async function updateCategory(req, res) {
try {
const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID.'
        });
    }

    const { name, slug, description, image_url, parent_id, status } = req.body;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof slug !== 'string' ||
        !slug.trim() ||
        !['active', 'inactive'].includes(status)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Valid name, slug, and status are required for an update.'
        });
    }

    const updated = await categoryModel.updateCategory(id, {
        name: name.trim(),
        slug: slug.trim(),
        description,
        image_url,
        parent_id,
        status
    });

    if (!updated) {
        return res.status(404).json({
            success: false,
            message: 'Category not found or no changes were made.'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Category updated successfully.'
    });
} catch (error) {
    console.error('Error updating category:', error.message);

    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'A category with this slug already exists.'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Failed to update category.'
    });
}

}

// Delete a category
async function deleteCategory(req, res) {
try {
const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID.'
        });
    }

    const deleted = await categoryModel.deleteCategory(id);

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: 'Category not found.'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Category deleted successfully.'
    });
} catch (error) {
    console.error('Error deleting category:', error.message);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
            success: false,
            message: 'This category is being used by products or subcategories and cannot be deleted.'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Failed to delete category.'
    });
}
}

module.exports = {
getAllCategories,
getCategoryById,
createCategory,
updateCategory,
deleteCategory
};
