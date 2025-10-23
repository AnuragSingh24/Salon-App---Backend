const Gallery = require('../models/Gallery');
const jwt = require('jsonwebtoken');

// Admin role check
function checkAdmin(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== 'admin') throw new Error('Access denied. Admins only.');

  return decoded;
}

// Create gallery entry
async function createGallery(req, res) {
  try {
    const admin = checkAdmin(req);
    const gallery = new Gallery({
      ...req.body,
      uploadedBy: admin.userId // assuming userId is in token
    });
    await gallery.save();
    res.status(201).json(gallery);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Get all gallery entries
async function getGallery(req, res) {
  try {
    const galleryItems = await Gallery.find().populate('uploadedBy', 'name');
    res.json(galleryItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update gallery entry
async function updateGallery(req, res) {
  try {
    checkAdmin(req);
    const gallery = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!gallery) return res.status(404).json({ error: 'Gallery item not found' });
    res.json(gallery);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Delete gallery entry
async function deleteGallery(req, res) {
  try {
    checkAdmin(req);
    const gallery = await Gallery.findByIdAndDelete(req.params.id);
    if (!gallery) return res.status(404).json({ error: 'Gallery item not found' });
    res.json({ message: 'Gallery item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  createGallery,
  getGallery,
  updateGallery,
  deleteGallery
};