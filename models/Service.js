const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  duration: { type: Number, required: true }, // in minutes
  price: { type: Number, required: true },
    image: {
    type: String
  },
  category: String
});

module.exports = mongoose.model('Service', serviceSchema);