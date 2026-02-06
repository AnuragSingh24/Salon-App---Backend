const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
   bookingType: {
    type: String,
    enum: ['service', 'package', 'appointment'],
    required: true
  },
  serviceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null }],
  stylistIds : [{type : mongoose.Schema.Types.ObjectId , ref : 'Stylist'}],
  packageId: {type: mongoose.Schema.Types.ObjectId, ref: 'Package', default: null},
  date: Date,
  timeSlot: String,
  totalPrice: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);
