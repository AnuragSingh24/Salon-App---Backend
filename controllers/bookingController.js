const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
  try {
    const { userId, serviceIds, date, timeSlot, totalPrice, notes } = req.body;
    const booking = new Booking({ userId, serviceIds, date, timeSlot, totalPrice, notes });
    await booking.save();
    res.status(201).json({ message: 'Booking created successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
