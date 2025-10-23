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

    // Proceed with booking creation
    const { serviceIds, date, timeSlot, totalPrice, notes } = req.body;
    const booking = new Booking({ userId, serviceIds, date, timeSlot, totalPrice, notes });
    await booking.save();

    res.status(201).json({ message: 'Booking created successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};