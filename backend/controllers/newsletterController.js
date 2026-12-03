const newsletterModel = require('../models/newsletterModel');

exports.subscribe = async (req, res) => {
    try {
        const email = (req.body.email || '').trim().toLowerCase();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.render('pages/newsletter-result', {
                success: false,
                message: 'Please enter a valid email address.',
                currentUser: req.session.user || null
            });
        }

        await newsletterModel.subscribe(email);

        return res.render('pages/newsletter-result', {
            success: true,
            message: 'Thank you for subscribing to the Estetica newsletter! You will receive updates about our latest products and offers.',
            currentUser: req.session.user || null
        });

    } catch (error) {
        console.error('Newsletter subscription error:', error.message);

        return res.status(500).send('Unable to process your subscription.');
    }
};