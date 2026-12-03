const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const productImageModel = require('../models/productImageModel');
const reviewModel = require('../models/reviewModel')

exports.showProductsPage = async (req, res) => {
try {
const search = req.query.search || '';
const category = req.query.category || '';

    const [allProducts, categories] = await Promise.all([
        productModel.getAllProducts(),
        categoryModel.getAllCategories()
    ]);

    let products = allProducts;

    // Filter products by name
    if (search.trim()) {
        const searchTerm = search.trim().toLowerCase();

        products = products.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );
    }

    // Filter products by category
    if (category) {
        products = products.filter(product =>
            String(product.category_id) === String(category)
        );
    }

    // Retrieve images for the filtered products
    products = await Promise.all(
        products.map(async product => {
            const images = await productImageModel.getImagesByProductId(
                product.id
            );

            return {
                ...product,
                image_url: images.length > 0 ? images[0].image_url : null
            };
        })
    );

    res.render('pages/products', {
        products,
        categories,
        search,
        selectedCategory: category
    });

} catch (error) {
    console.error('Error loading products page:', error);

    res.status(500).send('Unable to load products at the moment.');
}
};


exports.showProductDetailsPage = async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(404).send('Product not found.');
        }

        const product = await productModel.getProductById(productId);

        if (!product || product.status !== 'active') {
            return res.status(404).send('Product not found.');
        }

        const [images, reviews] = await Promise.all([
            productImageModel.getImagesByProductId(productId),
            reviewModel.getReviewsByProductId(productId)
        ]);

        const totalReviews = reviews.length;

        const averageRating = totalReviews > 0
            ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
            : 0;

        res.render('pages/product-details', {
            product,
            images,
            reviews,
            totalReviews,
            averageRating,
            reviewSuccess: req.query.reviewSuccess === '1'
        });

    } catch (error) {
        console.error('Error loading product details:', error);
        res.status(500).send('Unable to load product details.');
    }
};