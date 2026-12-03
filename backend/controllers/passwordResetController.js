const crypto = require('crypto');
const bcrypt = require('bcrypt');

const userModel = require('../models/userModel');
const passwordResetModel = require('../models/passwordResetModel');
const emailService = require('../services/emailService');

// Display forgot password page
exports.showForgotPasswordPage = (req, res) => {
res.render('auth/forgot-password', {
error: null,
success: null
});
};

// Request OTP
exports.forgotPassword = async (req, res) => {
try {
const email = typeof req.body.email === 'string'
? req.body.email.trim().toLowerCase()
: '';

    if (!email) {
        return res.status(400).render('auth/forgot-password', {
            error: 'Please enter your email address.',
            success: null
        });
    }

    const successMessage =
        'If an account exists with that email, an OTP will be sent.';

    const user = await userModel.findUserByEmail(email);

    if (!user || user.status !== 'active') {
        return res.render('auth/forgot-password', {
            error: null,
            success: successMessage
        });
    }

    // Generate a six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before storing it
    const otpHash = crypto
        .createHash('sha256')
        .update(otp)
        .digest('hex');

    // OTP expires after 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await passwordResetModel.createResetRequest(
        user.id,
        otpHash,
        expiresAt
    );

    // Send OTP to the user's email
    try {
        await emailService.sendPasswordResetOtp(user.email, otp);
    } catch (emailError) {
        await passwordResetModel.deleteResetRequest(user.id);
        throw emailError;
    }

    // Remember the account requesting the OTP
    req.session.passwordResetPendingUserId = user.id;

    return res.redirect('/verify-otp');

} catch (error) {
    console.error('Forgot password error:', error);

    return res.status(500).render('auth/forgot-password', {
        error: 'Unable to send verification code. Please try again.',
        success: null
    });
}

};

// Display OTP verification page
exports.showVerifyOtpPage = (req, res) => {
if (!req.session.passwordResetPendingUserId) {
return res.redirect('/forgot-password');
}

return res.render('auth/verify-otp', {
    error: null,
    success: null
});

};

// Verify OTP
exports.verifyOtp = async (req, res) => {
try {
const userId = req.session.passwordResetPendingUserId;

    const otp = typeof req.body.otp === 'string'
        ? req.body.otp.trim()
        : '';

    if (!userId) {
        return res.redirect('/forgot-password');
    }

    if (!/^\d{6}$/.test(otp)) {
        return res.status(400).render('auth/verify-otp', {
            error: 'Enter a valid six-digit OTP.',
            success: null
        });
    }

    const user = await userModel.findUserById(userId);

    if (!user || user.status !== 'active') {
        delete req.session.passwordResetPendingUserId;
        return res.redirect('/forgot-password');
    }

    const resetRequest =
        await passwordResetModel.findActiveResetRequestByUserId(userId);

    if (!resetRequest || resetRequest.verified_at) {
        return res.status(400).render('auth/verify-otp', {
            error: 'Invalid or expired OTP.',
            success: null
        });
    }

    // Maximum five attempts
    if (resetRequest.attempts >= 5) {
        await passwordResetModel.deleteResetRequest(userId);

        delete req.session.passwordResetPendingUserId;

        return res.status(400).render('auth/verify-otp', {
            error: 'Too many incorrect attempts. Request a new OTP.',
            success: null
        });
    }

    // Hash submitted OTP
    const submittedHash = crypto
        .createHash('sha256')
        .update(otp)
        .digest('hex');

    const submittedBuffer = Buffer.from(submittedHash, 'hex');
    const storedBuffer = Buffer.from(resetRequest.token_hash, 'hex');

    const isValid =
        submittedBuffer.length === storedBuffer.length &&
        crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!isValid) {
        await passwordResetModel.incrementAttempts(userId);

        return res.status(400).render('auth/verify-otp', {
            error: 'Incorrect OTP. Please try again.',
            success: null
        });
    }

    // Mark OTP as verified
    const verificationResult =
        await passwordResetModel.markVerified(userId);

    if (verificationResult.affectedRows !== 1) {
        return res.status(400).render('auth/verify-otp', {
            error: 'OTP verification failed. Please request a new code.',
            success: null
        });
    }

    // Move account into the password-reset stage
    delete req.session.passwordResetPendingUserId;
    req.session.passwordResetUserId = userId;

    return res.redirect('/reset-password');

} catch (error) {
    console.error('OTP verification error:', error);

    return res.status(500).render('auth/verify-otp', {
        error: 'Unable to verify OTP. Please try again.',
        success: null
    });
}

};

// Display new password page
exports.showResetPasswordPage = async (req, res) => {
try {
const userId = req.session.passwordResetUserId;

    if (!userId) {
        return res.redirect('/forgot-password');
    }

    const resetRequest =
        await passwordResetModel.findVerifiedResetRequest(userId);

    if (!resetRequest) {
        delete req.session.passwordResetUserId;
        return res.redirect('/forgot-password');
    }

    return res.render('auth/reset-password', {
        error: null
    });

} catch (error) {
    console.error('Show reset password error:', error);

    return res.status(500).send(
        'Unable to load password reset page.'
    );
}

};

// Save new password
exports.resetPassword = async (req, res) => {
try {
const userId = req.session.passwordResetUserId;

    if (!userId) {
        return res.redirect('/forgot-password');
    }

    const { newPassword, confirmPassword } = req.body;

    if (
        typeof newPassword !== 'string' ||
        typeof confirmPassword !== 'string' ||
        !newPassword ||
        !confirmPassword
    ) {
        return res.status(400).render('auth/reset-password', {
            error: 'Please complete all fields.'
        });
    }

    if (newPassword.length < 8) {
        return res.status(400).render('auth/reset-password', {
            error: 'Password must contain at least 8 characters.'
        });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).render('auth/reset-password', {
            error: 'Passwords do not match.'
        });
    }

    // Confirm OTP is verified and still valid
    const resetRequest =
        await passwordResetModel.findVerifiedResetRequest(userId);

    if (!resetRequest) {
        delete req.session.passwordResetUserId;
        return res.redirect('/forgot-password');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await userModel.changePassword(userId, passwordHash);

    // Delete OTP after successful password change
    await passwordResetModel.deleteResetRequest(userId);

    delete req.session.passwordResetUserId;

    return res.redirect('/login?passwordReset=1');

} catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).render('auth/reset-password', {
        error: 'Unable to reset your password. Please try again.'
    });
}

};