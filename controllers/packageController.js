const Package = require('../models/Package');

const jwt = require('jsonwebtoken');

const checkAdmin = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.role !== 'admin') {
    throw new Error('Access denied. Admins only.');
  }

  return decoded;
};

exports.createPackage = async (req, res) => {
  try {
    checkAdmin(req);
    const pkg = new Package(req.body); // imageUrl will be included in req.body
    await pkg.save();
    res.status(201).json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getPackages = async (req, res) => {
  try {
    checkAdmin(req); // admin auth check

    const packages = await Package.find()
      .populate({
        path: 'services',
        select: 'name duration price'
      })
      .lean();

    res.status(200).json({
      success: true,
      data: packages
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


exports.getPackageById = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id).populate('services');
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json(pkg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePackage = async (req, res) => {
  try {
    const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deletePackage = async (req, res) => {
  try {
    checkAdmin(req);
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ error: 'Package not found' });
    res.json({ message: 'Package deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getPackagesByCategory = async (req, res) => {
  try {
    console.log("QUERY:", req.query);
    console.log("HEADERS:", req.headers);

    const category = req.query.category; // 👈 STRICTLY query param

    let filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    const packages = await Package.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      category: category || "all",
      count: packages.length,
      packages
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
