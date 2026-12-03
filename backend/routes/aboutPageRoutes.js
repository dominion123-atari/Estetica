const express = require('express');
const router = express.Router();

const aboutPageController = require('../controllers/aboutPageController');

router.get('/about', aboutPageController.showAboutPage);

module.exports = router;