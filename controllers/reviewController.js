const Review = require('../models/Review');

// Create a review
exports.createReview = async (req, res) => {
  try {
    const review = new Review(req.body);
    await review.save();
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message });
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