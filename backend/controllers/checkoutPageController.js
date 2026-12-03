const cartModel = require('../models/cartModel');
const addressModel = require('../models/addressModel');

// Display checkout page
async function showCheckoutPage(req, res) {
    try {
        const userId = req.session.user.id;

        // Retrieve customer's cart
        const cart = await cartModel.getOrCreateCart(userId);
        const items = await cartModel.getCartItems(cart.id);

        // Prevent checkout with an empty cart
        if (items.length === 0) {
            return res.redirect('/cart?error=empty-cart');
        }

        // Retrieve customer's saved addresses
        const addresses = await addressModel.getAddressesByUserId(userId);

        // Calculate subtotal
        const subtotal = items.reduce(
            (total, item) =>
                total + Number(item.unit_price) * Number(item.quantity),
            0
        );

        const shippingFee = 0;
        const total = subtotal + shippingFee;

        return res.render('pages/checkout', {
            cart,
            items,
            addresses,
            subtotal,
            shippingFee,
            total,
            error: req.query.error || null
        });

    } catch (error) {
        console.error('Error loading checkout:', error.message);

        return res.redirect('/cart?error=checkout-failed');
    }
}

module.exports = {
    showCheckoutPage
};