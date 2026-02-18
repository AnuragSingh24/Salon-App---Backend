const Review = require('../models/Reviews');
const Booking = require('../models/Booking');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
// Create a review
// exports.createReview = async (req, res) => {
//   try {
//     const review = new Review(req.body);
//     await review.save();
//     res.status(201).json(review);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

function checkAdmin(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('Access denied. No token provided.');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.role !== 'admin') throw new Error('Access denied. Admins only.');

  return decoded;
}


const getDecodedFromReq = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Authorization token missing');
  }

  const token = authHeader.split(' ')[1];
  console.log(token);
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

// POST /api/reviews
// POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const decoded = getDecodedFromReq(req);

    if (!decoded) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { userId } = decoded;
    const { bookingId, rating, comment } = req.body;

    // ✅ Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    // ✅ Check if booking exists
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // ✅ Check booking belongs to user
    if (booking.userId.toString() !== userId) {
      return res.status(403).json({ error: "You can only review your own booking" });
    }

    // ✅ Allow only completed bookings
    if (booking.status !== "completed") {
      return res.status(400).json({ error: "You can only review completed bookings" });
    }

    // ✅ Prevent duplicate review
    const existing = await Review.findOne({ bookingId });
    if (existing) {
      return res.status(400).json({ error: "Review already exists" });
    }

    // ✅ Create review safely
    const review = await Review.create({
      userId,
      bookingId,
      stylistId: booking.stylistIds?.[0] || null,
      serviceId: booking.serviceIds?.[0] || null,
      rating,
      comment
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};





// Get reviews (filtered by service, package, or stylist)
exports.getReviews = async (req, res) => {
  try {
    const { serviceId, packageId, stylistId } = req.query;
    const filter = {};

    if (serviceId) filter.serviceId = serviceId;
    if (packageId) filter.packageId = packageId;
    if (stylistId) filter.stylistId = stylistId;

    const reviews = await Review.find(filter).populate('userId', 'name');
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Like a review
exports.likeReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!review) return res.status(404).json({ error: 'Review not found' });
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getReviewStats = async (req, res) => {
  try {
    const totalReviews = await Review.countDocuments();

    const averageResult = await Review.aggregate([
      { $group: { _id: null, avg: { $avg: "$rating" } } }
    ]);

    const breakdownResult = await Review.aggregate([
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 }
        }
      }
    ]);

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    breakdownResult.forEach(r => {
      const percentage =
        totalReviews > 0
          ? Math.round((r.count / totalReviews) * 100)
          : 0;

      breakdown[r._id] = percentage;
    });

    res.json({
      averageRating: averageResult[0]?.avg?.toFixed(1) || 0,
      totalReviews,
      breakdown
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/reviews
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("userId", "firstname lastname")
      .populate("serviceId", "name")
      .populate("stylistId", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getReviewDashboard =  async (req, res) => {
  try {
    checkAdmin(req);
    const stats = await Review.aggregate([
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
          repliedReviews: {
            $sum: {
              $cond: [{ $eq: ["$replied", true] }, 1, 0]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalReviews: 1,
          repliedReviews: 1,
          averageRating: { $round: ["$averageRating", 1] }
        }
      }
    ]);

    res.json(
      stats[0] || {
        averageRating: 0,
        totalReviews: 0,
        repliedReviews: 0
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


/**
 * GET /api/reviews/admin
 * Query:
 *   - rating (1–5)
 */

exports.getReviewsByRating = async (req, res) => {
  try {
    const { rating } = req.query;

    const filter = {};
    if (rating) filter.rating = Number(rating);

    const reviews = await Review.find(filter)
      .populate("userId", "firstname lastname email")
      .populate("stylistId", "name")
      .populate("serviceId", "name")
      .populate("packageId", "name")
      .populate({
        path: "bookingId",
        select: "bookingType"
      })
      .sort({ createdAt: -1 });

    const formatted = reviews.map(r => {
      const user = r.userId || {};

      // 🔥 SINGLE SOURCE FOR UI
      let serviceName = "General Appointment";

      if (r.bookingId?.bookingType === "service") {
        serviceName = r.serviceId?.name || "Service";
      }

      if (r.bookingId?.bookingType === "package") {
        serviceName = r.packageId?.name || "Package";
      }

      return {
        id: r._id,
        customerName:
          `${user.firstname || ""} ${user.lastname || ""}`.trim() || "Unknown User",
        rating: r.rating,
        service: serviceName, // ✅ package name comes here
        stylist: r.stylistId?.name || "N/A",
        status: r.replied ? "replied" : "pending",
        date: r.createdAt
      };
    });

    res.status(200).json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};
