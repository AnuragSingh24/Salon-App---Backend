
const express = require('express');
const router = express.Router();
const { getMyProfile, updateMyProfile ,getUpcomingConfirmedBookings  , cancelBooking , getAppointmentHistory} = require('../controllers/profileController');

router.get('/', getMyProfile);
router.put('/', updateMyProfile);
router.get('/upcoming', getUpcomingConfirmedBookings );
router.delete('/cancel/:id', cancelBooking)
router.get('/history',getAppointmentHistory)
module.exports = router; // ✅ must export router directly
