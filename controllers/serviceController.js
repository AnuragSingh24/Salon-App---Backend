const Service = require('../models/Service');
const jwt = require('jsonwebtoken');

// Admin role check
function checkAdmin(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== 'admin') throw new Error('Access denied. Admins only.');

  return decoded;
}

// Create service (admin only)
async function createService(req, res) {
  try {

     checkAdmin(req);
    const {
      name,
      description,
      duration,
      price,
      image,
      category,
      popular
    } = req.body;

    if (!name || !duration || !price || !category) {
      return res.status(400).json({
        message: "Required fields missing"
      });
    }
    const normalizedCategory = category.trim().toLowerCase();

    const service = await Service.create({
      name,
      description,
      duration,
      price,
      image,
     category : normalizedCategory,
      popular
    });

    res.status(201).json({
      success: true,
      data: service
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message
    });
  }
}

// Get all services (public)
async function getServices(req, res) {
  try {
    const services = await Service.find({ active: true });
    res.status(200).json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getServiceHeaderPrams(req, res) {
  try {
    // Read from query param: /api/services?category=nails
    const raw = req.query.category;
    const cat = raw?.trim().toLowerCase();

    const valid = ['hair', 'spa', 'nails', 'makeup', 'all'];
    const category = (cat && valid.includes(cat)) ? cat : 'all';

    console.log({
      queryCategoryRaw: raw,
      normalizedCategory: category,
      time: new Date().toISOString(),
    });

    // ✅ base filter: only active services
    const baseFilter = { active: true };

    // ✅ add category filter if not "all"
    const query =
      category === 'all'
        ? baseFilter
        : {
            ...baseFilter,
            category: new RegExp(`^${category}$`, 'i'),
          };

    const services = await Service
      .find(query)
      .sort({ id: 1 })
      .lean();

    return res.json(services);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message ?? 'Internal Server Error' });
  }
}


// Get service by ID (public)
async function getServiceById(req, res) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Update service (admin only)
async function updateService(req, res) {
  try {
    checkAdmin(req);
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Delete service (admin only)
async function deleteService(req, res) {
  try {
    checkAdmin(req);
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getServiceHeaderPrams
};