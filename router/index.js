const express = require('express'); 
const router = express.Router();
const authController = require('../controller/auth.js');
const { verifyotp, renderOtpPage } = require("../controller/auth.js");

router.post('/register', authController.register);
router.post('/contactForm', authController.contactForm);
router.get('/verifyotp', authController.renderOtpPage);
router.post('/verifyotp', authController.verifyotp);

module.exports = router;
