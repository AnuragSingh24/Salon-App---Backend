const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');
const Review = require('../models/Reviews'); 

function checkAdmin(req) {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return { error: "Access denied. No token provided." };
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return { error: "Access denied. Admins only." };
    }

    return { user: decoded };

  } catch (err) {
    return { error: "Invalid or expired token." };
  }
}



const getDecodedFromReq = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Authorization token missing');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded || !decoded.userId) {
      throw new Error('Invalid token payload');
    }

    return decoded; // { userId, email, role, iat, exp }
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
};

/* ===========================
   CREATE BOOKING
=========================== */
exports.createBooking = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);

    const {
      bookingType,
      serviceIds,
      packageId,
      stylistIds,
      date,
      timeSlot,
      totalPrice,
      customerInfo
    } = req.body;

    const booking = await Booking.create({
      userId: decoded.userId,          // ✅ THIS WAS MISSING
      bookingType,
      serviceIds: bookingType === 'service' ? serviceIds : [],
      packageId: bookingType === 'package' ? packageId : null,
      stylistIds,
      date: new Date(date),            // ✅ ensure Date type
      timeSlot,
      totalPrice,
      customerInfo,
      status: 'pending'                // ✅ explicit is better
    });

    res.status(201).json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



/* ===========================
   CHECK AVAILABILITY
=========================== */
exports.checkAvailability = async (req, res) => {
  try {
    const { date, timeSlot, stylistId } = req.body;

    if (!date || !timeSlot || !stylistId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const exists = await Booking.findOne({
      date,
      timeSlot,
      stylistIds: stylistId
    });

    if (exists) {
      return res.status(200).json({
        available: false,
        reason: "Slot already booked for this stylist."
      });
    }

    res.status(200).json({ available: true });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPendingReviewBookings = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);

    // 1️⃣ Get completed bookings of logged-in user
    const bookings = await Booking.find({
      userId: decoded.userId,
      status: 'completed'
    })
      .populate('serviceIds')
      .populate('packageId')
      .populate('stylistIds')
      .sort({ date: -1 });

    if (!bookings.length) {
      return res.status(200).json({ bookings: [] });
    }

    // 2️⃣ Get all reviews for these bookings
    const reviews = await Review.find({
      bookingId: { $in: bookings.map(b => b._id) }
    });

    const reviewedBookingIds = new Set(
      reviews.map(r => r.bookingId.toString())
    );

    // 3️⃣ Filter bookings without review
    const filteredBookings = bookings
      .filter(b => !reviewedBookingIds.has(b._id.toString()))
      .map((booking) => {

        let serviceName = '';

        if (booking.bookingType === 'service' && booking.serviceIds.length > 0) {
          serviceName = booking.serviceIds.map(s => s.name).join(', ');
        }

        if (booking.bookingType === 'package' && booking.packageId) {
          serviceName = booking.packageId.name;
        }

        const stylistName = booking.stylistIds.length > 0
          ? booking.stylistIds.map(s => s.name).join(', ')
          : 'Not Assigned';

        return {
          id: booking._id,
          serviceName,
          stylistName,
          date: booking.date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          time: booking.timeSlot,
          hasReview: false, // always false here
          price: `$${booking.totalPrice}`
        };
      });

    res.status(200).json({ bookings: filteredBookings });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    checkAdmin(req);
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    await Booking.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Booking deleted successfully"
    });

  } catch (error) {
    console.error("Delete booking error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {

    checkAdmin(req);
    const { id } = req.params;
    const { status } = req.body;

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Status updated successfully",
      data: updatedBooking
    });

  } catch (error) {
    console.error("Update Booking Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
