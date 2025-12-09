const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.post('/', bookingController.createBooking);
router.get('/', bookingController.availableSlots);
router.post('/check' , bookingController.check);
module.exports = router;
