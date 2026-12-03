const categoryModel = require('../models/categoryModel');

exports.showCategoriesPage = async (req, res) => {
    try {
        const categories = await categoryModel.getActiveCategories();

        return res.render('pages/categories', {
            categories,
            currentUser: req.session.user || null
        });

    } catch (error) {
        console.error('Categories page error:', error);

        return res.status(500).send('Unable to load categories.');
    }
};