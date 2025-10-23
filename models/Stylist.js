const mongoose = require('mongoose');

const stylistSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialization: [String], // e.g., ['Haircut', 'Massage']
  rating: { type: Number, default: 0 }, // average rating
  availableSlots: [String], // e.g., ['10:00 AM - 11:00 AM']
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Stylist', stylistSchema);
