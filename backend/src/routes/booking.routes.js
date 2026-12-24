const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.get('/', requireAuth, bookingController.getBookings);
router.get('/:id', requireAuth, bookingController.getBookingById);
router.post('/', requireAuth, bookingController.createBooking);
router.patch('/:id/status', requireAuth, bookingController.updateBookingStatus);
router.post('/:id/rate', requireAuth, bookingController.rateBooking);

module.exports = router;
