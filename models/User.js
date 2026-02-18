
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstname: { type: String, trim: true },
  lastname: { type: String, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: false },
  phone: { type: String, trim: true },
  birthdate: { type: Date }, // ✅ Added birthdate
  address: { type: String, trim: true }, // ✅ Added address
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  provider: {
    type: String,
    enum: ["local", "google"],
    default: "local"
  },
  googleId: String,

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
