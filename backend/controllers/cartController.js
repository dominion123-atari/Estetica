const cartModel = require('../models/cartModel')

async function getCart(req, res) {
try {
const userId = req.session.user.id;

    // Validate user ID
    if (!Number.isInteger(userId) || userId < 1) {
        return res.status(400).render({
            success: false,
            message: 'Invalid user ID.'
        });
    }

    // Retrieve the user's cart first
    const cart = await cartModel.getOrCreateCart(userId);

    // Then retrieve its items
    const items = await cartModel.getCartItems(cart.id);

    return res.status(200).json({
        success: true,
        count: items.length,
        data: {
            cart,
            items
        }
    });

} catch (error) {
    console.error('Error fetching cart:', error.message);

    return res.status(500).json({
        success: false,
        message: 'Failed to retrieve user cart.'
    });
}
}



//Add to Cart 
async function addToCart(req, res) {
try {
const userId = req.session.user.id;
const productId = Number(req.body.productId);
const quantity = Number(req.body.quantity);

    // Validate product ID
    if (!Number.isInteger(productId) || productId < 1) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID.'
        });
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            success: false,
            message: 'Quantity must be a positive integer.'
        });
    }

    // Retrieve or create the user's cart
    const cart = await cartModel.getOrCreateCart(userId);

    // Add the product to the cart
    const cartItem = await cartModel.addItemToCart(
        cart.id,
        productId,
        quantity
    );

    return res.status(201).json({
        success: true,
        message: 'Product added to cart successfully.',
        data: {
            cart,
            item: cartItem
        }
    });

} catch (error) {
    console.error('Error adding product to cart:', error.message);

    if (
        error.message === 'Product not found or inactive.' ||
        error.message === 'Insufficient stock available.'
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Failed to add product to cart.'
    });
}

}


// Update cart item
async function updateCartItem(req, res) {
    try {
        // Get the logged-in user's ID
        const userId = req.session.user.id;

        // Get product ID and quantity from the request body
        const productId = Number(req.body.productId);
        const quantity = Number(req.body.quantity);

        // Validate product ID
        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive integer.'
            });
        }

        // Find or create the customer's cart
        const cart = await cartModel.getOrCreateCart(userId);

        // Update the existing cart item
        const cartItem = await cartModel.updateCartItem(
            cart.id,
            productId,
            quantity
        );

        // Return the updated cart item
        return res.status(200).json({
            success: true,
            message: 'Cart item updated successfully.',
            data: cartItem
        });

    } catch (error) {
        console.error('Error updating cart item:', error.message);

        // Handle expected errors
        if (
            error.message === 'Product not found or inactive.' ||
            error.message === 'Item not found in this cart.' ||
            error.message === 'Insufficient stock available.' ||
            error.message === 'Quantity must be a positive integer.'
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update cart item.'
        });
    }
}



async function removeCartItem(req, res){
    try{
        const userId = req.session.user.id;
        const productId = Number(req.params.productId);

        //validate product Id
        if (!Number.isInteger(productId) || productId < 1){
            return res.status(400).json({
                success: false,
                message: 'Invalid product Id'
            });
        }
        // Retrieve the user's cart
        const cart = await cartModel.getOrCreateCart(userId);

        // Remove the product from the cart
        const removed = await cartModel.removeCartItem(
            cart.id,
            productId
        );

        // Check whether the item was removed
        if (!removed) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found.'
            });
        }

        // Return success response
        return res.status(200).json({
            success: true,
            message: 'Cart item removed successfully.'
        });

    }catch(error){
        console.error('Error removing cart item:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to remove cart item.'
        });
    }
}

// Clear all items from the user's cart
async function clearCart(req, res) {
    try {
        const userId = req.session.user.id;

        // Retrieve the user's cart
        const cart = await cartModel.getActiveCart(userId);

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'No active cart found.'
            });
        }

        // Remove all items from the cart
        const deletedItems = await cartModel.clearCart(cart.id);

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully.',
            deletedItems: deletedItems
        });

    } catch (error) {
        console.error('Error clearing cart:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to clear cart.'
        });
    }
}

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart
}