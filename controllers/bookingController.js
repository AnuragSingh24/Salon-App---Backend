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
      const exists = await Booking.findOne({ date, timeSlot, stylistIds });

    if (exists) {
      return res.status(400).json({ error: "Slot already booked. Try different time." });
    }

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



exports.checkAvailability = async (req, res) => {
  try {
    const { date, timeSlot, stylistId } = req.body;

    if (!date || !timeSlot || !stylistId)
      return res.status(400).json({ error: "Missing required fields" });

    // Check if stylist already has booking
    const exists = await Booking.findOne({ date, timeSlot, stylistIds: stylistId });

    if (exists) {
      return res.status(200).json({
        available: false,
        message: "Slot already booked for this stylist."
      });
    }

    return res.status(200).json({ available: true });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

