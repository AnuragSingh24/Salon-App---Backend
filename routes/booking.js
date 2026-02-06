const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.post("/check", bookingController.checkAvailability);
router.post("/create", bookingController.createBooking);
router.get('/pending-reviews', bookingController.getPendingReviewBookings);


module.exports = router;
