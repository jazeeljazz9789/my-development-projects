const express = require('express');
const router = express.Router();
const otpController = require('../controllers/otp.controller');
const rateLimit = require('express-rate-limit');

// Rate limiting for sending OTP to prevent abuse
const sendOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 OTP requests per windowMs
  message: {
    success: false,
    message: 'Too many OTP requests from this IP, please try again after 15 minutes.'
  }
});

router.post('/send-otp', sendOtpLimiter, otpController.sendOtp);
router.post('/verify-otp', otpController.verifyOtp);

module.exports = router;
