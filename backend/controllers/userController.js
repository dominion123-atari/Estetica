const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');

// Display the registration page
exports.showRegisterPage = (req, res) => {
    res.render('auth/register', {
        error: null,
        formData: {}
    });
};


// Display the login page
exports.showLoginPage = (req, res) => {
    res.render('auth/login', {
        error: null,
        success: req.query.registered
            ? 'Your account was created successfully. Please log in.'
            : null,
        email: ''
    });
};


// Register a new customer
exports.registerUser = async (req, res) => {
    try {
        let {
            first_name,
            last_name,
            email,
            password,
            phone
        } = req.body;

        // Normalize submitted values
        first_name = typeof first_name === 'string' ? first_name.trim() : '';
        last_name = typeof last_name === 'string' ? last_name.trim() : '';
        email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        phone = typeof phone === 'string' ? phone.trim() : '';

        // Validate required fields
        if (!first_name || !last_name || !email || !password) {
            return res.status(400).render('auth/register', {
                error: 'First name, last name, email, and password are required.',
                formData: { first_name, last_name, email, phone }
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).render('auth/register', {
                error: 'Please provide a valid email address.',
                formData: { first_name, last_name, email, phone }
            });
        }

        // Validate password length
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).render('auth/register', {
                error: 'Password must contain at least 8 characters.',
                formData: { first_name, last_name, email, phone }
            });
        }

        // Check for an existing account
        const existingUser = await userModel.findUserByEmail(email);

        if (existingUser) {
            return res.status(409).render('auth/register', {
                error: 'An account with this email already exists.',
                formData: { first_name, last_name, email, phone }
            });
        }

        // Hash the password
        const password_hash = await bcrypt.hash(password, 12);

        // Create the customer account
        await userModel.createUser({
            first_name,
            last_name,
            email,
            password_hash,
            phone: phone || null
        });

        // Redirect after successful registration
        return res.redirect('/login?registered=1');

    } catch (error) {
        console.error('Registration error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).render('auth/register', {
                error: 'An account with this email already exists.',
                formData: {
                    first_name: req.body.first_name || '',
                    last_name: req.body.last_name || '',
                    email: req.body.email || '',
                    phone: req.body.phone || ''
                }
            });
        }

        return res.status(500).render('auth/register', {
            error: 'Unable to register your account. Please try again.',
            formData: {
                first_name: req.body.first_name || '',
                last_name: req.body.last_name || '',
                email: req.body.email || '',
                phone: req.body.phone || ''
            }
        });
    }
};


// Log in an existing user
exports.loginUser = async (req, res) => {
    try {
        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';

        const password = req.body.password;

        // Validate required fields
        if (!email || typeof password !== 'string' || !password) {
            return res.status(400).render('auth/login', {
                error: 'Email and password are required.',
                success: null
            });
        }

        // Find user
        const user = await userModel.findUserByEmail(email);

        if (!user) {
            return res.status(401).render('auth/login', {
                error: 'Invalid email or password.',
                success: null
            });
        }

        // Check account status
        // Check account status
        if (user.status !== 'active') {

            const message = user.status === 'suspended'
                ? 'Your account has been suspended. Please contact support.'
                : 'Your account is inactive. Please contact support.';

            return res.status(403).render('auth/login', {
                error: message,
                success: null
            });
        }

        // Verify password
        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).render('auth/login', {
                error: 'Invalid email or password.',
                success: null
            });
        }

        // Regenerate session to help prevent session fixation
        req.session.regenerate((error) => {
            if (error) {
                console.error('Session regeneration error:', error);

                return res.status(500).render('auth/login', {
                    error: 'Unable to log in at this time. Please try again.',
                    success: null
                });
            }

            // Store only necessary identity information
            req.session.user = {
                id: user.id,
                role: user.role
            };

            // Save the session before redirecting
            req.session.save((saveError) => {
                if (saveError) {
                    console.error('Session save error:', saveError);

                    return res.status(500).render('auth/login', {
                        error: 'Unable to complete login. Please try again.',
                        success: null
                    });
                }

                return res.redirect(
                    user.role === 'admin'
                        ? '/admin/dashboard'
                        : '/customer/dashboard'
                );
            });
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).render('auth/login', {
            error: 'Unable to log in at this time. Please try again.',
            success: null
        });
    }
};


// Get the currently authenticated user's information
exports.getCurrentUser = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'Please log in to continue.'
            });
        }

        const user = await userModel.findUserById(
            req.session.user.id
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User account not found.'
            });
        }

        if (user.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'This account is not currently active.'
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get current user error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve account information.'
        });
    }
};


// Log out the current user
exports.logoutUser = (req, res) => {
    if (!req.session) {
        return res.redirect('/login');
    }

    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);

            return res.status(500).send(
                'Unable to log out at this time. Please try again.'
            );
        }

        res.clearCookie('estetica.sid');

        return res.redirect('/login');
    });
};


// Update logged-in customer's profile
exports.updateProfile = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'Please log in to continue.'
            });
        }

        const userId = req.session.user.id;

        const { first_name, last_name, phone } = req.body;

        // Validate required fields
        if (
            typeof first_name !== 'string' ||
            !first_name.trim() ||
            typeof last_name !== 'string' ||
            !last_name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'First name and last name are required.'
            });
        }

        // Validate phone
        if (
            phone !== undefined &&
            phone !== null &&
            typeof phone !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Phone must be a valid string.'
            });
        }

        // Confirm that the user exists
        const existingUser = await userModel.findUserById(userId);

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const userData = {
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            phone: phone ? phone.trim() : null
        };

        const updated = await userModel.updateUserProfile(
            userId,
            userData
        );

        if (!updated) {
            return res.status(400).json({
                success: false,
                message: 'Profile was not updated.'
            });
        }

        const updatedUser = await userModel.findUserById(userId);

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: updatedUser
        });

    } catch (error) {
        console.error('Error updating profile:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update profile.'
        });
    }
};


// Change logged-in user's password
exports.changePassword = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'Please log in to continue.'
            });
        }

        const userId = req.session.user.id;
        const { currentPassword, newPassword } = req.body;

        // Validate required fields
        if (
            typeof currentPassword !== 'string' ||
            !currentPassword ||
            typeof newPassword !== 'string' ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required.'
            });
        }

        // Validate new password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 8 characters long.'
            });
        }

        // Retrieve the current password hash
        const user = await userModel.getUserPasswordHash(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Verify current password
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        // Hash and save the new password
        const passwordHash = await bcrypt.hash(newPassword, 12);

        const updated = await userModel.changePassword(
            userId,
            passwordHash
        );

        if (!updated) {
            return res.status(400).json({
                success: false,
                message: 'Password was not updated.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully.'
        });

    } catch (error) {
        console.error('Error changing password:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to change password.'
        });
    }
};


exports.showProfilePage = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.redirect('/login');
        }

        const user = await userModel.findUserById(req.session.user.id);

        if (!user) {
            return res.redirect('/login');
        }

        return res.render('pages/customer/profile', {
            currentUser: user
        });
    } catch (error) {
        console.error('Error showing profile page:', error);
        return res.status(500).send('Unable to load profile page.');
    }
};