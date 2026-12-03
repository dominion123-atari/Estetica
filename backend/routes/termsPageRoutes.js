const express = require('express');
const router = express.Router();

const termsPageController = require('../controllers/termsPageController');

router.get('/terms-and-conditions', termsPageController.showTermsPage);

module.exports = router;