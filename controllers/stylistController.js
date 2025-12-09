const Stylist = require('../models/Stylist');
const jwt = require('jsonwebtoken');

// Middleware-like function to check admin role
const checkAdmin = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== 'admin') throw new Error('Access denied. Admins only.');

  return decoded;
};



const checkCust = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== 'customer' && decoded.role !== 'admin') throw new Error('Access denied customer only and admin.');

  return decoded;
};

// Create stylist
async function createStylist(req, res) {
  try {
    checkAdmin(req);
    const stylist = new Stylist(req.body);
    await stylist.save();
    res.status(201).json(stylist);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Get all stylists
async function getStylists(req, res) {
  try {
    checkCust(req);
    const stylists = await Stylist.find();
    res.json(stylists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update stylist
async function updateStylist(req, res) {
  try {
    checkAdmin(req);
    const stylist = await Stylist.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!stylist) return res.status(404).json({ error: 'Stylist not found' });
    res.json(stylist);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Delete stylist
async function deleteStylist(req, res) {
  try {
    checkAdmin(req);
    const stylist = await Stylist.findByIdAndDelete(req.params.id);
    if (!stylist) return res.status(404).json({ error: 'Stylist not found' });
    res.json({ message: 'Stylist deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  createStylist,
  getStylists,
  updateStylist,
  deleteStylist
};