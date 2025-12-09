const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  serviceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
  stylistIds : [{type : mongoose.Schema.Types.ObjectId , ref : 'Stylist'}],
  date: Date,
  timeSlot: String,
  totalPrice: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);
