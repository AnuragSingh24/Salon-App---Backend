const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true // ✅ one review per booking
  },
  stylistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stylist' }, // <-- Added stylist reference
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
  likes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', reviewSchema);