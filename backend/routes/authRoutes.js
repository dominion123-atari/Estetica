const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const passwordResetController = require('../controllers/passwordResetController');

// Display registration and login pages
router.get('/register', userController.showRegisterPage);
router.get('/login', userController.showLoginPage);

// Process registration and login forms
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

// Log out the current user
router.post('/logout', userController.logoutUser);

// Forgot Password

router.get(
    '/forgot-password',
    passwordResetController.showForgotPasswordPage
);

router.post(
    '/forgot-password',
    passwordResetController.forgotPassword
);

// Forgot password
router.get('/forgot-password', passwordResetController.showForgotPasswordPage);
router.post('/forgot-password', passwordResetController.forgotPassword);

// OTP verification
router.get('/verify-otp', passwordResetController.showVerifyOtpPage);
router.post('/verify-otp', passwordResetController.verifyOtp);

// New password
router.get('/reset-password', passwordResetController.showResetPasswordPage);
router.post('/reset-password', passwordResetController.resetPassword);

module.exports = router;