const TimeSlot = require("../models/timeslot");
const jwt = require('jsonwebtoken');


function checkAdmin(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.role !== 'admin') {
    throw new Error('Access denied. Admins only.');
  }

  return decoded;
}

function checkCustomer(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.role !== 'admin' && decoded.role !== 'customer') {
    throw new Error('Access denied. Customer and Admins only.');
  }

  return decoded;
}



/* Utility to add minutes */
const addMinutes = (time, minutes) => {
  const [h, m] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m + minutes, 0, 0);

  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};

exports.createTimeSlots = async (req, res) => {
  try {

    checkAdmin(req);
    const { dayOfWeek, startTime, endTime, duration } = req.body;

    if (!dayOfWeek || !startTime || !endTime || !duration) {
      return res.status(400).json({ message: "All fields required" });
    }

    let slots = [];
    let currentTime = startTime;

    while (true) {
      const nextTime = addMinutes(currentTime, duration);

      if (nextTime > endTime) break;

      slots.push({
        dayOfWeek,
        startTime: currentTime,
        endTime: nextTime,
        duration,
        available: true,
      });

      currentTime = nextTime;
    }

    await TimeSlot.insertMany(slots);

    res.status(201).json({
      success: true,
      message: "Time slots created successfully",
      slots,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.getTimeSlots = async (req, res) => {
  try {
    checkAdmin(req);

    const slots = await TimeSlot.find().sort({
      dayOfWeek: 1,
      startTime: 1
    });

    res.status(200).json({
      success: true,
      slots
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.toggleAvailability = async (req, res) => {
  try {
    checkAdmin(req);

    const { id } = req.params;

    const slot = await TimeSlot.findById(id);
    if (!slot) {
      return res.status(404).json({ message: "Time slot not found" });
    }

    slot.available = !slot.available;
    await slot.save();

    res.status(200).json({
      success: true,
      slot
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteTimeSlot = async (req, res) => {
  try {
    checkAdmin(req);

    const { id } = req.params;

    const deleted = await TimeSlot.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Time slot not found" });
    }

    res.status(200).json({
      success: true,
      message: "Time slot deleted successfully",
      id
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/timeSlot/public?day=Monday

exports.getSlotsByDay = async (req, res) => {
  try {
    checkCustomer(req);
    const { day } = req.query;

    const slots = await TimeSlot.find({
      dayOfWeek: day,
      available: true
    }).sort({ startTime: 1 });

    res.json({ slots });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




