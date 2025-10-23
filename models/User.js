const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstname : String,
  lastname : String,
  email: { type: String, unique: true },
  passwordHash: String,
  phone: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
