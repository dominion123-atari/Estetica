const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const productImageModel = require('../models/productImageModel');

async function showProducts(req, res) {
    try {
        const products = await productModel.getAllProductsForAdmin();

        return res.render('pages/admin/products', {
            products,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Admin products error:', error.message);
        return res.status(500).send('Unable to load products.');
    }
}

async function showAddProductPage(req, res) {
    try {
        const categories = await categoryModel.getAllCategories();

        return res.render('pages/admin/addProduct', {
            categories,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Add product page error:', error.message);
        return res.status(500).send('Unable to load add product page.');
    }
}

async function createProductPage(req, res) {
    console.log('Form data:', req.body);
    try {
        const {
            name,
            sku,
            description,
            category_id,
            price,
            compare_at_price,
            stock_quantity,
            weight_kg,
            status,
            is_featured
        } = req.body;

        // Generate slug automatically from product name
        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');

        // Basic validation
        if (!name || !sku || !price) {
            return res.status(400).send('Product name, SKU and price are required.');
        }

        const productData = {
            name: name.trim(),
            sku: sku.trim(),
            slug,
            description,
            category_id: category_id || null,
            price: Number(price),
            compare_at_price: compare_at_price ? Number(compare_at_price) : null,
            stock_quantity: Number(stock_quantity) || 0,
            weight_kg: weight_kg ? Number(weight_kg) : null,
            status: status || 'draft',
            is_featured: is_featured === '1'
        };

        const product = await productModel.createProduct(productData);

        if (req.file) {
            await productImageModel.addProductImage({
                product_id: product.id,
                image_url: `/uploads/products/${req.file.filename}`,
                alt_text: product.name,
                is_primary: 1,
                sort_order: 0
            });
        }
        return res.redirect('/admin/products?success=created');

    } catch (error) {
        console.error('Create product error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).send('This SKU or product slug already exists.');
        }

        return res.status(500).send('Unable to create product.');
    }
}


async function showEditProductPage(req, res) {
    try {
        const productId = req.params.id;

        const product = await productModel.getProductById(productId);

        if (!product) {
            return res.status(404).send('Product not found.');
        }

        const categories = await categoryModel.getAllCategories();

        const images = await productImageModel.getImagesByProductId(productId);

        return res.render('pages/admin/editProduct', {
            product,
            categories,
            images,
            currentUser: req.session.user
        });

    } catch (error) {
        console.error('Edit product page error:', error.message);
        return res.status(500).send('Unable to load edit product page.');
    }
}

async function updateProductPage(req, res) {
    try {
        const productId = req.params.id;

        const existingProduct = await productModel.getProductById(productId);

        if (!existingProduct) {
            return res.status(404).send('Product not found.');
        }

        const {
            name,
            sku,
            slug,
            description,
            category_id,
            price,
            compare_at_price,
            stock_quantity,
            weight_kg,
            status,
            is_featured
        } = req.body;

        if (!name?.trim() || !sku?.trim() || !slug?.trim() || price === undefined || price === '') {
            return res.status(400).send('Name, SKU, slug and price are required.');
        }

        const productData = {
            name: name.trim(),
            sku: sku.trim(),
            slug: slug.trim(),
            description,
            category_id: category_id || null,
            price: Number(price),
            compare_at_price: compare_at_price ? Number(compare_at_price) : null,
            stock_quantity: Number(stock_quantity) || 0,
            weight_kg: weight_kg ? Number(weight_kg) : null,
            status: status || 'draft',
            is_featured: is_featured === '1'
        };

        if (!Number.isFinite(productData.price) || productData.price < 0) {
            return res.status(400).send('Enter a valid product price.');
        }

        await productModel.updateProduct(productId, productData);

        // Save a newly uploaded image, if provided
        if (req.file) {
            const imageId = await productImageModel.addProductImage({
                product_id: productId,
                image_url: `/uploads/products/${req.file.filename}`,
                alt_text: productData.name,
                is_primary: 0,
                sort_order: 0
            });

            await productImageModel.setPrimaryImage(productId, imageId);
        }

        return res.redirect('/admin/products?success=updated');

    } catch (error) {
        console.error('Update product error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).send('The SKU or slug is already in use.');
        }

        return res.status(500).send('Unable to update product.');
    }
}

async function archiveProduct(req, res) {
    try {
        const productId = req.params.id;

        const existingProduct = await productModel.getProductById(productId);

        if (!existingProduct) {
            return res.status(404).send('Product not found.');
        }

        await productModel.deleteProduct(productId);
        return res.redirect('/admin/products?success=archived');

    } catch (error) {
        console.error('Archive product error:', error.message);
        return res.status(500).send('Unable to archive product.');
    }
}

module.exports = {
    showProducts,
    showAddProductPage,
    createProductPage,
    showEditProductPage,
    updateProductPage,
    archiveProduct
};