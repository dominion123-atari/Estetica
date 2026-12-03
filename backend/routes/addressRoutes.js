const express = require('express');
const router = express.Router();

const addressController = require('../controllers/addressController');
const { isAuthenticated } = require('../middleware/userMiddleware');

// Get all addresses belonging to the logged-in user
router.get('/', isAuthenticated, addressController.getAddressesByUserId);

// Create a new address
router.post('/', isAuthenticated, addressController.createAddress);

// Update an existing address
router.put('/:id', isAuthenticated, addressController.updateAddress);

//Delete an existing address
router.delete('/:id', isAuthenticated, addressController.deleteAddress);

//Set Address as default
router.patch('/:id/default', isAuthenticated, addressController.setDefaultAddress);

module.exports = router;
