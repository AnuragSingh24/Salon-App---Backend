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
    const service = new Service(req.body);
    await service.save();
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Get all services (public)
async function getServices(req, res) {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


async function getServiceHeaderPrams(req , res) {

   
 try {
    // Read from query param: /api/services?category=nails
    const raw = (req.query.category);
    const cat = raw?.trim().toLowerCase();

    const valid = ['hair', 'spa', 'nails', 'makeup', 'all'] ;
    const category = (cat && valid.includes(cat )) ? cat : 'all';

    // For debugging, to confirm what server actually receives
    console.log({
      queryCategoryRaw: raw,
      normalizedCategory: category,
      time: new Date().toISOString(),
    });

    const query = category === 'all'
      ? {}
      : { category: new RegExp(`^${category}$`, 'i') }; // exact, case-insensitive

    const services = await Service.find(query).sort({ id: 1 }).lean();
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