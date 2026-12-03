const emailService = require('../services/emailService');

exports.showContactPage = (req, res) => {
    res.render('pages/contact', {
        currentUser: req.session.user || null,

        contactEmail: process.env.CONTACT_EMAIL || process.env.EMAIL_USER || '',
        contactPhone: process.env.CONTACT_PHONE || '',
        contactAddress: process.env.CONTACT_ADDRESS || '',
        contactLocation: process.env.CONTACT_LOCATION || '',
        contactHours: process.env.CONTACT_HOURS || '',

        success: req.query.success || null,
        error: req.query.error || null
    });
};

exports.submitContactForm = async (req, res) => {
    try {
        const { name, email, phone, subject, message, website } = req.body;

        // Simple honeypot spam check
        if (website) {
            return res.redirect('/contact?success=1');
        }

        if (
            !name?.trim() ||
            !email?.trim() ||
            !subject?.trim() ||
            !message?.trim()
        ) {
            return res.redirect('/contact?error=missing-fields');
        }

        const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!validEmail.test(email.trim())) {
            return res.redirect('/contact?error=invalid-email');
        }

        if (
            name.length > 100 ||
            email.length > 150 ||
            subject.length > 150 ||
            message.length > 5000
        ) {
            return res.redirect('/contact?error=message-too-long');
        }

        await emailService.sendContactMessage({
            name: name.trim(),
            email: email.trim(),
            phone: phone?.trim() || '',
            subject: subject.trim(),
            message: message.trim()
        });

        return res.redirect('/contact?success=1');

    } catch (error) {
        console.error('Contact form error:', error);

        return res.redirect('/contact?error=send-failed');
    }
};