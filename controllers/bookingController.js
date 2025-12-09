const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');

exports.createBooking = async (req, res) => {
  try {
    // Extract token from headers
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { userId, role } = decoded;

    // Role-based access check
    if (role !== 'customer') {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    // Extract booking details from request body
    const { serviceIds, stylistIds, date, timeSlot, totalPrice, notes } = req.body;

    // Create and save booking
    const booking = new Booking({
      userId,
      serviceIds,
      stylistIds,
      date,
      timeSlot,
      totalPrice,
      notes
    });

    await booking.save();

    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};



exports.availableSlots = async (req, res) => {
  try {
    const timeSlotRaw = req.query.timeSlot;
    const timeSlot = normalizeSlot(timeSlotRaw);
    if (!timeSlot) {
      return res.status(400).json({ error: 'timeSlot is required' });
    }

    const specialty = req.query.specialty; // optional
    const query = {
      isActive: true,
      availableSlots: timeSlot, // exact match in array
    };
    if (specialty) {
      query.specialty = new RegExp(`^${specialty}$`, 'i');
    }

    const stylists = await Stylist.find(query)
      .sort({ rating: -1, name: 1 })
      .lean();

    return res.json(stylists);
  } catch (err) {
    console.error('[GET /stylists/available] Error:', err);
    return res.status(500).json({ error: err.message ?? 'Internal Server Error' });
  }
};



exports.check = async (req, res) => {
  try {
    const { stylistId, date, timeSlot: timeSlotRaw } = req.body;
    if (!stylistId) return res.status(400).json({ error: 'stylistId is required' });
    if (!date)      return res.status(400).json({ error: 'date is required' });
    if (!timeSlotRaw) return res.status(400).json({ error: 'timeSlot is required' });

    const timeSlot = normalizeSlot(timeSlotRaw);
    const bookingDate = new Date(date);

    // 1) Stylist has this slot and is active?
    const stylist = await Stylist.findOne({
      _id: stylistId,
      isActive: true,
      availableSlots: timeSlot,
    }).lean();

    if (!stylist) {
      return res.json({
        available: false,
        reason: 'Stylist does not have this time slot available or is inactive.',
      });
    }

    // 2) Check for existing booking that conflicts (same stylist, date, timeslot)
    const conflicting = await Booking.findOne({
      stylistId,
      timeSlot,
      // Match same calendar day (if time-of-day in timeSlot is already handled)
      date: bookingDate,
      status: { $in: ['pending', 'confirmed', 'completed'] }, // anything not cancelled
    }).lean();

    if (conflicting) {
      return res.json({
        available: false,
        reason: 'This time slot is already booked for the stylist.',
      });
    }

    // Available
    return res.json({
      available: true,
      reason: 'Stylist is available for this time slot.',
      stylist,
    });
  } catch (err) {
    console.error('[POST /availability/check] Error:', err);
    return res.status(500).json({ error: err.message ?? 'Internal Server Error' });
  }
};


