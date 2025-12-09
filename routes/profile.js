
const express = require('express');
const router = express.Router();
const { getMyProfile, updateMyProfile ,getUpcomingConfirmedBookings } = require('../controllers/profileController');

router.get('/', getMyProfile);
router.put('/', updateMyProfile);
router.get('/upcoming', getUpcomingConfirmedBookings );
module.exports = router; // ✅ must export router directly
