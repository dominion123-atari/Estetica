const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');

exports.showHomePage = async (req, res) => {
    try {
        const [products, categories] = await Promise.all([
            productModel.getAllProducts(),
            categoryModel.getAllCategories()
        ]);

        res.render('pages/home', {
            products: products.filter(product => product.is_featured).slice(0, 5),
            categories: categories.slice(0, 6)
        });

    } catch (error) {
        console.error('Homepage error:', error);

        res.status(500).send('Unable to load the homepage. Please try again later.');
    }
};
