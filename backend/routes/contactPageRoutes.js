const express = require('express');

const router = express.Router();

const contactPageController = require('../controllers/contactPageController');

router.get('/contact', contactPageController.showContactPage);

router.post('/contact', contactPageController.submitContactForm);

module.exports = router;