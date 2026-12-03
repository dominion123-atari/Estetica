const cartModel = require('../models/cartModel');

// Display the cart page
exports.showCartPage = async (req, res) => {
    try {
        const userId = req.session.user.id;

        // Retrieve the customer's cart
        const cart = await cartModel.getOrCreateCart(userId);

        // Retrieve the products in the cart
        const items = await cartModel.getCartItems(cart.id);

        // Calculate the subtotal for display
        const subtotal = items.reduce((total, item) => {
            return total + Number(item.price) * Number(item.quantity);
        }, 0);

        res.render('pages/cart', {
            cart,
            items,
            subtotal,
            success: req.query.success || '',
            error: req.query.error || ''
        });

    } catch (error) {
        console.error('Error loading cart page:', error);
        res.status(500).send('Unable to load your cart right now.');
    }
};


// Add a product to the cart
exports.addToCartPage = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.redirect('/products?error=invalid-product');
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.redirect('/products?error=invalid-quantity');
        }

        const cart = await cartModel.getOrCreateCart(userId);

        await cartModel.addItemToCart(
            cart.id,
            productId,
            quantity
        );

        return res.redirect('/cart?success=added');

    } catch (error) {
        console.error('Error adding product to cart:', error);

        if (
            error.message === 'Product not found or inactive.' ||
            error.message === 'Insufficient stock available.'
        ) {
            return res.redirect('/products?error=unavailable');
        }

        return res.redirect('/products?error=cart-failed');
    }
};


// Update a cart item's quantity
exports.updateCartItemPage = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);

        // Validate the submitted values
        if (!Number.isInteger(productId) || productId < 1) {
            return res.redirect('/cart?error=invalid-product');
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.redirect('/cart?error=invalid-quantity');
        }

        // Retrieve the customer's cart
        const cart = await cartModel.getOrCreateCart(userId);

        // Debugging information
        console.log('Updating cart item...');
        console.log('User ID:', userId);
        console.log('Cart ID:', cart.id);
        console.log('Product ID:', productId);
        console.log('Requested quantity:', quantity);

        // Update the database
        const result = await cartModel.updateCartItem(
            cart.id,
            productId,
            quantity
        );

        console.log('Update result:', result);

        return res.redirect('/cart?success=updated');

    } catch (error) {
        console.error('Error updating cart item:', error);

        if (error.message === 'Insufficient stock available.') {
            return res.redirect('/cart?error=insufficient-stock');
        }

        if (error.message === 'Item not found in this cart.') {
            return res.redirect('/cart?error=item-not-found');
        }

        return res.redirect('/cart?error=update-failed');
    }
};


// Remove a product from the cart
exports.removeCartItemPage = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.redirect('/cart?error=invalid-product');
        }

        const cart = await cartModel.getOrCreateCart(userId);

        const removed = await cartModel.removeCartItem(
            cart.id,
            productId
        );

        if (!removed) {
            return res.redirect('/cart?error=item-not-found');
        }

        return res.redirect('/cart?success=removed');

    } catch (error) {
        console.error('Error removing cart item:', error);

        return res.redirect('/cart?error=remove-failed');
    }
};