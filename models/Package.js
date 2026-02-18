const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true
  },

  name: {
    type: String,
    required: true
  },

  subtitle: {
    type: String
  },

  description: {
    type: String
  },

  price: {
    type: Number,
    required: true
  },

  originalPrice: {
    type: Number
  },

  duration: {
    type: Number, // total minutes
  },

  services: [
    {
      type: String // service names (UI-level services)
    }
  ],

  image: {
    type: String
  },

  popular: {
    type: Boolean,
    default: false
  },

  icon: {
    type: String,
    enum: ['Crown', 'Heart', 'Sparkles', 'Zap', 'Gift'],
    required: true,
    default : 'Zap'
  },
  features: [
    {
      type: String
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Package', packageSchema);
