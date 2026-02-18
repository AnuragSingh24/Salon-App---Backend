const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

router.post('/', reviewController.createReview);
router.get('/', reviewController.getReviews);
router.post('/:id/like', reviewController.likeReview); // <-- Like endpoint
router.get ('/stats', reviewController.getReviewStats);
router.get("/all", reviewController.getAllReviews);
router.get("/dashboard", reviewController.getReviewDashboard);
router.get("/admin", reviewController.getReviewsByRating);
module.exports = router;