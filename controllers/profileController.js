
// controllers/profileController.js

// GET /api/profile - return current user's profile

// controllers/profileController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Reviews');
exports.getMyProfile = async (req, res) => {
  try {
    // 1) Extract token from Authorization header
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // 2) Verify and decode
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId; // <-- you said you set this in your JWT

    // 3) Fetch user
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ user });
  } catch (err) {
    return res.status(401).json({ error: err.message || 'Invalid token' });
  }
}


// PUT /api/profile - update current user's profile


function getDecodedFromReq(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    const err = new Error('Access denied. No token provided.');
    err.code = 401;
    throw err;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded; // expected payload: { userId, role, ... }
  } catch (e) {
    const err = new Error('Invalid token');
    err.code = 401;
    throw err;
  }
}

exports.updateMyProfile = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);
    const userId = decoded.userId;

    const { firstname, lastname, phone, birthdate, address } = req.body;

    const updates = {};
    if (typeof firstname === 'string') updates.firstname = firstname.trim();
    if (typeof lastname === 'string') updates.lastname = lastname.trim();
    if (typeof phone === 'string') updates.phone = phone.trim();
    if (typeof address === 'string') updates.address = address.trim();
    // birthdate: allow ISO string or Date
    if (birthdate) {
      const d = new Date(birthdate);
      if (!isNaN(d.getTime())) updates.birthdate = d;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ message: 'Profile updated', user });
  } catch (err) {
    const status = err.message.includes('Access denied') ? 401 : 400;
    return res.status(status).json({ error: err.message });
  }
}



exports.getUpcomingConfirmedBookings = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);
    const userId = decoded.userId;

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const bookings = await Booking.find({
      userId,
      status: { $in: ['pending', 'confirmed'] },
      date: { $gte: startOfToday }
    })
      .populate({
        path: 'serviceIds',
        select: 'name duration price'
      })
      .populate({
        path: 'packageId',
        select: 'name duration price image'
      })
      .populate({
        path: 'stylistIds',
        select: 'name'
      })
      .sort({ date: 1, timeSlot: 1 })
      .select('-__v')
      .lean();

    return res.json({ bookings });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};




// (Optional) Admin-only: GET /api/profile/:id - get any user by id
exports.getUserById = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admins only.' });
    }

    const { id } = req.params;
    const user = await User.findById(id).select('-passwordHash').lean();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};


exports.cancelBooking = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);

    if (!decoded) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userId = decoded.userId;
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    // ✅ Update status instead of deleting
    const booking = await Booking.findOneAndUpdate(
      { _id: id, userId },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    return res.json({
      message: 'Booking cancelled successfully',
      booking,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};



/* ===========================
   COMPLETED APPOINTMENT HISTORY
=========================== */
exports.getAppointmentHistory = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);
    const { userId } = decoded;

    const bookings = await Booking.find({
      userId,
      status: { $in: ['completed'] }
    })
      .populate('serviceIds', 'name price')
      .populate('packageId', 'name price')
      .populate('stylistIds', 'name')
      .sort({ date: -1 })
      .lean();

    const formatted = await Promise.all(
      bookings.map(async (b) => {

        const review = await Review.findOne({
          bookingId: b._id
        }).lean();

        // Determine booking type
        let title = "General Appointment";
        let price = b.totalPrice || 0;

        if (b.packageId) {
          title = b.packageId.name;
          price = b.packageId.price;
        } 
        else if (b.serviceIds && b.serviceIds.length > 0) {
          title = b.serviceIds[0].name;
          price = b.serviceIds[0].price;
        }

        return {
          id: b._id,
          bookingType: b.packageId
            ? "package"
            : b.serviceIds?.length > 0
            ? "service"
            : "general",

          title,
          stylistName: b.stylistIds?.[0]?.name || "Stylist",
          date: b.date,
          time: b.timeSlot,
          price,
          review: review
            ? {
                rating: review.rating,
                comment: review.comment
              }
            : null
        };
      })
    );

    res.status(200).json({
      success: true,
      bookings: formatted
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
