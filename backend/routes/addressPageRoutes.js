const express = require('express');
const router = express.Router();

const addressPageController = require('../controllers/addressPageController');
const { isAuthenticated } = require('../middleware/userMiddleware');

// Display addresses
router.get(
    '/addresses',
    isAuthenticated,
    addressPageController.showAddressPage
);

// Display add address form
router.get(
    '/addresses/new',
    isAuthenticated,
    addressPageController.showAddAddressPage
);

// Save new address
router.post(
    '/addresses',
    isAuthenticated,
    addressPageController.createAddressPage
);

// Display edit address form
router.get(
    '/addresses/:id/edit',
    isAuthenticated,
    addressPageController.showEditAddressPage
);

// Update address
router.post(
    '/addresses/:id/edit',
    isAuthenticated,
    addressPageController.updateAddress
);

// Set default address
router.post(
    '/addresses/:id/default',
    isAuthenticated,
    addressPageController.setDefaultAddress
);

// Delete address
router.post(
    '/addresses/:id/delete',
    isAuthenticated,
    addressPageController.deleteAddress
);


module.exports = router;