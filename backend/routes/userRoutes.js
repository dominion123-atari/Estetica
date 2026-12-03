const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/userMiddleware');

// Authentication routes
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

// User account routes
router.get('/me', isAuthenticated, userController.getCurrentUser);
router.post('/logout', isAuthenticated, userController.logoutUser);

// Update customer profile
router.put('/profile', isAuthenticated, userController.updateProfile);

// Change password
router.patch('/password', isAuthenticated, userController.changePassword);

// Customer Profile
router.get('/profile', isAuthenticated, userController.showProfilePage);

module.exports = router;

